import asyncio
import base64
import io
import platform
import time
from datetime import datetime
from typing import Optional, List, Dict, Any

import httpx
import psutil

from app.core.config import settings
from app.core.logging_config import get_logger

logger = get_logger(__name__)

_last_net_io = None
_last_net_time = None


class SystemService:
    async def get_stats(self) -> Dict[str, Any]:
        global _last_net_io, _last_net_time

        cpu_freq = psutil.cpu_freq()
        ram = psutil.virtual_memory()
        battery = psutil.sensors_battery()

        # Network speed calculation
        current_net = psutil.net_io_counters()
        current_time = time.time()
        bytes_sent_sec = 0.0
        bytes_recv_sec = 0.0
        if _last_net_io and _last_net_time:
            elapsed = current_time - _last_net_time
            if elapsed > 0:
                bytes_sent_sec = (current_net.bytes_sent - _last_net_io.bytes_sent) / elapsed
                bytes_recv_sec = (current_net.bytes_recv - _last_net_io.bytes_recv) / elapsed
        _last_net_io = current_net
        _last_net_time = current_time

        # Disks
        disks = []
        for part in psutil.disk_partitions(all=False):
            try:
                usage = psutil.disk_usage(part.mountpoint)
                disks.append({
                    "device": part.device,
                    "mountpoint": part.mountpoint,
                    "total_gb": round(usage.total / (1024 ** 3), 2),
                    "used_gb": round(usage.used / (1024 ** 3), 2),
                    "free_gb": round(usage.free / (1024 ** 3), 2),
                    "percent": usage.percent,
                })
            except PermissionError:
                continue

        # Battery
        battery_data = None
        if battery:
            battery_data = {
                "percent": battery.percent,
                "plugged": battery.power_plugged,
                "time_left_seconds": battery.secsleft if battery.secsleft != psutil.POWER_TIME_UNLIMITED else None,
            }

        # GPU (optional)
        gpu_data = await self.get_gpu_info()

        return {
            "cpu": {
                "percent": psutil.cpu_percent(interval=None),
                "frequency_mhz": cpu_freq.current if cpu_freq else None,
                "count": psutil.cpu_count(logical=False),
                "count_logical": psutil.cpu_count(logical=True),
                "per_core": psutil.cpu_percent(percpu=True),
            },
            "ram": {
                "total_gb": round(ram.total / (1024 ** 3), 2),
                "used_gb": round(ram.used / (1024 ** 3), 2),
                "available_gb": round(ram.available / (1024 ** 3), 2),
                "percent": ram.percent,
            },
            "disks": disks,
            "network": {
                "bytes_sent": current_net.bytes_sent,
                "bytes_recv": current_net.bytes_recv,
                "bytes_sent_sec": round(bytes_sent_sec, 2),
                "bytes_recv_sec": round(bytes_recv_sec, 2),
            },
            "battery": battery_data,
            "gpu": gpu_data,
            "uptime_seconds": time.time() - psutil.boot_time(),
            "timestamp": datetime.utcnow().isoformat(),
            "platform": platform.system(),
            "hostname": platform.node(),
        }

    async def get_processes(self, limit: int = 20) -> List[Dict]:
        processes = []
        for proc in psutil.process_iter(["pid", "name", "cpu_percent", "memory_percent", "status", "username"]):
            try:
                info = proc.info
                processes.append({
                    "pid": info["pid"],
                    "name": info["name"] or "Unknown",
                    "cpu_percent": round(info["cpu_percent"] or 0, 2),
                    "memory_percent": round(info["memory_percent"] or 0, 2),
                    "status": info["status"] or "unknown",
                    "username": info["username"],
                })
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                continue

        processes.sort(key=lambda x: x["cpu_percent"], reverse=True)
        return processes[:limit]

    async def kill_process(self, pid: int) -> bool:
        try:
            proc = psutil.Process(pid)
            proc.terminate()
            proc.wait(timeout=3)
            return True
        except psutil.NoSuchProcess:
            return False
        except psutil.AccessDenied:
            logger.warning(f"Access denied killing process {pid}")
            return False
        except psutil.TimeoutExpired:
            proc.kill()
            return True

    async def get_gpu_info(self) -> Optional[List[Dict]]:
        try:
            import GPUtil
            gpus = GPUtil.getGPUs()
            if not gpus:
                return None
            return [
                {
                    "name": gpu.name,
                    "memory_total_mb": gpu.memoryTotal,
                    "memory_used_mb": gpu.memoryUsed,
                    "memory_percent": round((gpu.memoryUsed / gpu.memoryTotal) * 100, 1) if gpu.memoryTotal else 0,
                    "temperature": gpu.temperature,
                    "load": round(gpu.load * 100, 1),
                }
                for gpu in gpus
            ]
        except Exception:
            return None

    async def take_screenshot(self) -> str:
        try:
            import pyautogui
            screenshot = pyautogui.screenshot()
            buffered = io.BytesIO()
            screenshot.save(buffered, format="PNG")
            return base64.b64encode(buffered.getvalue()).decode("utf-8")
        except Exception as e:
            logger.error(f"Screenshot failed: {e}")
            raise

    async def get_weather(self, city: str) -> Dict:
        if not settings.WEATHER_API_KEY:
            return {"error": "Weather API key not configured"}
        url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={settings.WEATHER_API_KEY}&units=metric"
        async with httpx.AsyncClient() as client:
            resp = await client.get(url, timeout=10)
            resp.raise_for_status()
            data = resp.json()
            return {
                "city": data["name"],
                "country": data["sys"]["country"],
                "temperature": round(data["main"]["temp"], 1),
                "feels_like": round(data["main"]["feels_like"], 1),
                "humidity": data["main"]["humidity"],
                "description": data["weather"][0]["description"].capitalize(),
                "icon": data["weather"][0]["icon"],
                "wind_speed": data["wind"]["speed"],
            }

    async def system_shutdown(self) -> bool:
        try:
            if platform.system() == "Windows":
                import subprocess
                subprocess.Popen(["shutdown", "/s", "/t", "10"])
            else:
                import subprocess
                subprocess.Popen(["shutdown", "-h", "+1"])
            return True
        except Exception as e:
            logger.error(f"Shutdown failed: {e}")
            return False

    async def system_restart(self) -> bool:
        try:
            if platform.system() == "Windows":
                import subprocess
                subprocess.Popen(["shutdown", "/r", "/t", "10"])
            else:
                import subprocess
                subprocess.Popen(["reboot"])
            return True
        except Exception as e:
            logger.error(f"Restart failed: {e}")
            return False

    async def system_sleep(self) -> bool:
        try:
            if platform.system() == "Windows":
                import ctypes
                ctypes.windll.PowrProf.SetSuspendState(0, 1, 0)
            else:
                import subprocess
                subprocess.run(["systemctl", "suspend"])
            return True
        except Exception as e:
            logger.error(f"Sleep failed: {e}")
            return False

    async def lock_screen(self) -> bool:
        try:
            if platform.system() == "Windows":
                import ctypes
                ctypes.windll.user32.LockWorkStation()
            elif platform.system() == "Darwin":
                import subprocess
                subprocess.run(["pmset", "displaysleepnow"])
            else:
                import subprocess
                subprocess.run(["xdg-screensaver", "lock"])
            return True
        except Exception as e:
            logger.error(f"Lock screen failed: {e}")
            return False


system_service = SystemService()
