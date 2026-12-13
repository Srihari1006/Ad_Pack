"""Timing and memory measurement helpers for algorithm benchmarking."""

import statistics
import time
import tracemalloc
from collections.abc import Callable
from dataclasses import dataclass
from typing import TypeVar

T = TypeVar("T")


@dataclass(frozen=True, slots=True)
class MeasuredExecution:
    """Measured runtime and peak memory for an algorithm execution."""

    median_time_ms: float
    peak_memory_kb: float


def measure_callable(fn: Callable[[], T], repetitions: int = 5) -> tuple[T, MeasuredExecution]:
    """Measure median execution time (perf_counter) and peak traced memory (tracemalloc)."""
    if repetitions < 1:
        raise ValueError("repetitions must be >= 1")

    timings_ms: list[float] = []
    peak_bytes = 0
    last_result: T | None = None

    tracemalloc.start()
    try:
        tracemalloc.reset_peak()
        for _ in range(repetitions):
            start = time.perf_counter()
            last_result = fn()
            elapsed_ms = (time.perf_counter() - start) * 1000.0
            timings_ms.append(elapsed_ms)
        _, peak_bytes = tracemalloc.get_traced_memory()
    finally:
        tracemalloc.stop()

    assert last_result is not None
    return last_result, MeasuredExecution(
        median_time_ms=round(statistics.median(timings_ms), 4),
        peak_memory_kb=round(peak_bytes / 1024.0, 2),
    )
