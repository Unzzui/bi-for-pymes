"""
DataQuality BI Platform - Core Module
Professional data processing system for intelligent Excel/CSV analysis
"""

from .processor import DataProcessor
from .database import DatabaseManager
from .config import Config

__all__ = ['DataProcessor', 'DatabaseManager', 'Config']