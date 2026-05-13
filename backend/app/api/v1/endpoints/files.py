import os
import shutil
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import FileResponse

from app.core.security import get_current_user, require_admin

router = APIRouter()

SAFE_ROOT = Path(os.path.expanduser("~"))


def _safe_path(path: str) -> Path:
    resolved = Path(path).resolve()
    if not str(resolved).startswith(str(SAFE_ROOT)):
        raise HTTPException(status_code=403, detail="Access denied: path outside home directory")
    return resolved


@router.get("/browse")
async def browse_directory(
    path: str = None,
    current_user: dict = Depends(get_current_user),
):
    target = _safe_path(path or str(SAFE_ROOT))
    if not target.exists():
        raise HTTPException(status_code=404, detail="Path not found")
    if not target.is_dir():
        raise HTTPException(status_code=400, detail="Path is not a directory")

    items = []
    for item in sorted(target.iterdir(), key=lambda x: (not x.is_dir(), x.name)):
        try:
            stat = item.stat()
            items.append({
                "name": item.name,
                "path": str(item),
                "is_dir": item.is_dir(),
                "size": stat.st_size if item.is_file() else 0,
                "modified": stat.st_mtime,
                "extension": item.suffix.lower() if item.is_file() else None,
            })
        except PermissionError:
            continue

    return {
        "path": str(target),
        "parent": str(target.parent),
        "items": items,
    }


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    destination: str = None,
    current_user: dict = Depends(get_current_user),
):
    dest_dir = _safe_path(destination or str(SAFE_ROOT / "Downloads"))
    if not dest_dir.is_dir():
        raise HTTPException(status_code=400, detail="Destination must be a directory")

    dest_file = dest_dir / file.filename
    with open(dest_file, "wb") as f:
        content = await file.read()
        f.write(content)

    return {"filename": file.filename, "path": str(dest_file), "size": len(content)}


@router.get("/download")
async def download_file(
    path: str,
    current_user: dict = Depends(get_current_user),
):
    target = _safe_path(path)
    if not target.is_file():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(str(target), filename=target.name)


@router.delete("/")
async def delete_file(
    path: str,
    current_user: dict = Depends(require_admin),
):
    target = _safe_path(path)
    if not target.exists():
        raise HTTPException(status_code=404, detail="Path not found")
    if target.is_dir():
        shutil.rmtree(target)
    else:
        target.unlink()
    return {"deleted": path}


@router.post("/copy")
async def copy_file(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    src = _safe_path(body.get("source", ""))
    dst = _safe_path(body.get("destination", ""))
    if not src.exists():
        raise HTTPException(status_code=404, detail="Source not found")
    if src.is_dir():
        shutil.copytree(str(src), str(dst))
    else:
        shutil.copy2(str(src), str(dst))
    return {"copied": str(src), "to": str(dst)}


@router.post("/move")
async def move_file(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    src = _safe_path(body.get("source", ""))
    dst = _safe_path(body.get("destination", ""))
    if not src.exists():
        raise HTTPException(status_code=404, detail="Source not found")
    shutil.move(str(src), str(dst))
    return {"moved": str(src), "to": str(dst)}
