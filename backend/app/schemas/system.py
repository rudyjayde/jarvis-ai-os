from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class CPUStats(BaseModel):
    percent: float
    frequency_mhz: Optional[float]
    count: int
    count_logical: int


class RAMStats(BaseModel):
    total_gb: float
    used_gb: float
    available_gb: float
    percent: float


class DiskStats(BaseModel):
    device: str
    mountpoint: str
    total_gb: float
    used_gb: float
    free_gb: float
    percent: float


class NetworkStats(BaseModel):
    bytes_sent: int
    bytes_recv: int
    bytes_sent_sec: float
    bytes_recv_sec: float


class BatteryStats(BaseModel):
    percent: float
    plugged: bool
    time_left_seconds: Optional[int]


class GPUStats(BaseModel):
    name: str
    memory_total_mb: float
    memory_used_mb: float
    memory_percent: float
    temperature: Optional[float]
    load: Optional[float]


class SystemStats(BaseModel):
    cpu: CPUStats
    ram: RAMStats
    disks: List[DiskStats]
    network: NetworkStats
    battery: Optional[BatteryStats]
    gpu: Optional[List[GPUStats]]
    uptime_seconds: float
    timestamp: datetime


class ProcessInfo(BaseModel):
    pid: int
    name: str
    cpu_percent: float
    memory_percent: float
    status: str
    username: Optional[str]


class SystemAlert(BaseModel):
    level: str  # info | warning | critical
    message: str
    timestamp: datetime
