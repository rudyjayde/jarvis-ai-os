import os
import platform
import subprocess
import time
import webbrowser
from pathlib import Path
from typing import Dict, Any, Optional, List

from app.core.logging_config import get_logger

logger = get_logger(__name__)

DANGEROUS_PATTERNS = [
    "rm -rf /", "format c:", "del /f /s /q c:\\", "mkfs", ":(){:|:&};:",
    "dd if=/dev/zero", "chmod -R 777 /", "> /dev/sda", "wget http",
]

REQUIRES_CONFIRMATION = ["shutdown", "restart", "kill", "delete", "remove", "format"]


class CommandService:
    async def execute(
        self,
        command_type: str,
        command: str,
        args: Optional[Dict] = None,
        user_role: str = "user",
    ) -> Dict[str, Any]:
        args = args or {}
        start = time.time()

        is_safe, reason = self._validate_command(command)
        if not is_safe:
            return {
                "result": f"Command blocked: {reason}",
                "status": "blocked",
                "execution_time_ms": 0,
            }

        try:
            if command_type == "app":
                result = await self.open_application(command, args.get("path"))
            elif command_type == "process":
                result = await self.close_process(command)
            elif command_type == "shell":
                result = await self.run_shell(command, user_role)
            elif command_type == "media":
                result = await self.control_media(command)
            elif command_type == "file":
                result = await self.manage_file(
                    args.get("operation", "list"),
                    command,
                    args.get("destination"),
                )
            elif command_type == "volume":
                result = await self.set_volume(int(args.get("level", 50)))
            elif command_type == "url":
                result = await self.open_url(command)
            else:
                result = {"output": f"Unknown command type: {command_type}", "success": False}

            elapsed = round((time.time() - start) * 1000, 2)
            return {
                "result": result,
                "status": "success" if result.get("success", True) else "failed",
                "execution_time_ms": elapsed,
            }
        except Exception as e:
            elapsed = round((time.time() - start) * 1000, 2)
            logger.error(f"Command execution error [{command_type}] {command}: {e}")
            return {
                "result": {"error": str(e), "success": False},
                "status": "failed",
                "execution_time_ms": elapsed,
            }

    async def open_application(self, app_name: str, path: Optional[str] = None) -> Dict:
        try:
            if path:
                subprocess.Popen([path])
                return {"output": f"Opened {path}", "success": True}

            system = platform.system()
            if system == "Windows":
                os.startfile(app_name) if os.path.exists(app_name) else subprocess.Popen(app_name, shell=True)
            elif system == "Darwin":
                subprocess.Popen(["open", "-a", app_name])
            else:
                subprocess.Popen([app_name])
            return {"output": f"Launched: {app_name}", "success": True}
        except Exception as e:
            return {"output": str(e), "success": False}

    async def close_process(self, process_name: str) -> Dict:
        import psutil
        killed = []
        for proc in psutil.process_iter(["pid", "name"]):
            if process_name.lower() in (proc.info["name"] or "").lower():
                try:
                    proc.terminate()
                    killed.append(proc.info["pid"])
                except (psutil.AccessDenied, psutil.NoSuchProcess):
                    pass
        if killed:
            return {"output": f"Terminated processes: {killed}", "success": True}
        return {"output": f"No process found matching: {process_name}", "success": False}

    async def run_shell(self, command: str, user_role: str) -> Dict:
        if user_role != "admin":
            return {"output": "Shell execution requires admin privileges", "success": False}

        try:
            result = subprocess.run(
                command,
                shell=True,
                capture_output=True,
                text=True,
                timeout=30,
            )
            output = result.stdout or result.stderr or "(no output)"
            return {
                "output": output,
                "return_code": result.returncode,
                "success": result.returncode == 0,
            }
        except subprocess.TimeoutExpired:
            return {"output": "Command timed out after 30 seconds", "success": False}

    async def control_media(self, action: str) -> Dict:
        try:
            import pyautogui
            actions = {
                "play_pause": pyautogui.press("playpause"),
                "next": pyautogui.press("nexttrack"),
                "prev": pyautogui.press("prevtrack"),
                "volume_up": pyautogui.press("volumeup"),
                "volume_down": pyautogui.press("volumedown"),
                "mute": pyautogui.press("volumemute"),
            }
            if action in actions:
                actions[action]
                return {"output": f"Media action executed: {action}", "success": True}
            return {"output": f"Unknown media action: {action}", "success": False}
        except Exception as e:
            return {"output": str(e), "success": False}

    async def manage_file(self, operation: str, path: str, destination: Optional[str] = None) -> Dict:
        import shutil
        p = Path(path)
        try:
            if operation == "list":
                if p.is_dir():
                    items = [
                        {"name": item.name, "is_dir": item.is_dir(), "size": item.stat().st_size if item.is_file() else 0}
                        for item in sorted(p.iterdir(), key=lambda x: (not x.is_dir(), x.name))
                    ]
                    return {"items": items, "success": True}
                return {"output": "Not a directory", "success": False}
            elif operation == "delete":
                if p.is_dir():
                    shutil.rmtree(p)
                else:
                    p.unlink()
                return {"output": f"Deleted: {path}", "success": True}
            elif operation == "copy" and destination:
                if p.is_dir():
                    shutil.copytree(path, destination)
                else:
                    shutil.copy2(path, destination)
                return {"output": f"Copied to: {destination}", "success": True}
            elif operation == "move" and destination:
                shutil.move(path, destination)
                return {"output": f"Moved to: {destination}", "success": True}
            elif operation == "mkdir":
                p.mkdir(parents=True, exist_ok=True)
                return {"output": f"Directory created: {path}", "success": True}
            return {"output": f"Unknown file operation: {operation}", "success": False}
        except Exception as e:
            return {"output": str(e), "success": False}

    async def set_volume(self, level: int) -> Dict:
        level = max(0, min(100, level))
        try:
            if platform.system() == "Windows":
                from ctypes import cast, POINTER
                from comtypes import CLSCTX_ALL
                from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume
                devices = AudioUtilities.GetSpeakers()
                interface = devices.Activate(IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
                volume = cast(interface, POINTER(IAudioEndpointVolume))
                volume.SetMasterVolumeLevelScalar(level / 100, None)
            elif platform.system() == "Linux":
                subprocess.run(["amixer", "sset", "Master", f"{level}%"], capture_output=True)
            return {"output": f"Volume set to {level}%", "success": True}
        except Exception as e:
            return {"output": str(e), "success": False}

    async def set_brightness(self, level: int) -> Dict:
        level = max(0, min(100, level))
        try:
            import screen_brightness_control as sbc
            sbc.set_brightness(level)
            return {"output": f"Brightness set to {level}%", "success": True}
        except Exception as e:
            return {"output": str(e), "success": False}

    async def open_url(self, url: str) -> Dict:
        try:
            webbrowser.open(url)
            return {"output": f"Opened URL: {url}", "success": True}
        except Exception as e:
            return {"output": str(e), "success": False}

    def _validate_command(self, command: str) -> tuple:
        cmd_lower = command.lower()
        for pattern in DANGEROUS_PATTERNS:
            if pattern.lower() in cmd_lower:
                return False, f"Dangerous pattern detected: '{pattern}'"
        return True, "ok"

    async def get_installed_apps(self) -> List[Dict]:
        apps = []
        if platform.system() == "Windows":
            common_paths = [
                os.path.join(os.environ.get("ProgramFiles", ""), ),
                os.path.join(os.environ.get("ProgramFiles(x86)", ""), ),
            ]
            known_apps = [
                {"name": "Chrome", "command": "chrome"},
                {"name": "Firefox", "command": "firefox"},
                {"name": "VS Code", "command": "code"},
                {"name": "Notepad", "command": "notepad"},
                {"name": "Calculator", "command": "calc"},
                {"name": "Task Manager", "command": "taskmgr"},
                {"name": "Explorer", "command": "explorer"},
                {"name": "PowerShell", "command": "powershell"},
                {"name": "Command Prompt", "command": "cmd"},
            ]
            apps = known_apps
        return apps


command_service = CommandService()
