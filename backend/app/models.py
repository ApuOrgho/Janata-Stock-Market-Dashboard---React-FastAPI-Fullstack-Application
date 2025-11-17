"""
SQLAlchemy ORM models for stock market data
"""

from sqlalchemy import Column, Integer, String, Float, Date, DateTime
from sqlalchemy.sql import func
from app.db import Base


class StockData(Base):
    """
    Stock market data model
    Represents individual stock records with trading information
    """
    __tablename__ = "stock_data"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False, index=True)
    trade_code = Column(String(50), nullable=False, index=True)
    high = Column(Float, nullable=False)
    low = Column(Float, nullable=False)
    open = Column(Float, nullable=False)
    close = Column(Float, nullable=False)
    volume = Column(Integer, nullable=False, default=0)
    
    # Metadata timestamps
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    def __repr__(self):
        return (
            f"<StockData(id={self.id}, date={self.date}, "
            f"trade_code={self.trade_code}, close={self.close})>"
        )
