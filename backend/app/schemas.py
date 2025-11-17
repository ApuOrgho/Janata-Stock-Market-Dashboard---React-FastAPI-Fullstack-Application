"""
Pydantic schemas for request/response validation
"""

from pydantic import BaseModel, Field
from datetime import date, datetime
from typing import Optional, List


class StockDataBase(BaseModel):
    """Base schema with common fields"""
    date: date
    trade_code: str = Field(..., min_length=1, max_length=50)
    high: float = Field(..., ge=0)  # Allow 0 (changed from gt=0)
    low: float = Field(..., ge=0)   # Allow 0 (changed from gt=0)
    open: float = Field(..., ge=0)  # Allow 0 (changed from gt=0)
    close: float = Field(..., ge=0) # Allow 0 (changed from gt=0)
    volume: int = Field(default=0, ge=0)


class StockDataCreate(StockDataBase):
    """Schema for creating stock data"""
    pass


class StockDataUpdate(BaseModel):
    """Schema for updating stock data (all fields optional)"""
    date: Optional[date] = None
    trade_code: Optional[str] = None
    high: Optional[float] = None
    low: Optional[float] = None
    open: Optional[float] = None
    close: Optional[float] = None
    volume: Optional[int] = None


class StockDataResponse(StockDataBase):
    """Schema for stock data responses"""
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True


class PaginatedResponse(BaseModel):
    """Generic paginated response schema"""
    total: int
    page: int
    page_size: int
    pages: int
    data: List[StockDataResponse]


class ChartDataResponse(BaseModel):
    """Schema for chart data (simplified for frontend visualization)"""
    date: date
    close: float
    open: float
    high: float
    low: float
    volume: int
    trade_code: str

    class Config:
        orm_mode = True
