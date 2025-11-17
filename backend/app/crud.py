"""
CRUD (Create, Read, Update, Delete) operations for stock data
"""

from sqlalchemy.orm import Session
from sqlalchemy import desc, func, and_
from app.models import StockData
from app.schemas import StockDataCreate, StockDataUpdate
from datetime import date
from typing import Optional, List, Tuple


class StockDataCRUD:
    """CRUD operations for StockData"""

    @staticmethod
    def create(db: Session, stock_data: StockDataCreate) -> StockData:
        """Create a new stock data record"""
        db_stock = StockData(**stock_data.dict())
        db.add(db_stock)
        db.commit()
        db.refresh(db_stock)
        return db_stock

    @staticmethod
    def get_by_id(db: Session, stock_id: int) -> Optional[StockData]:
        """Get stock data by ID"""
        return db.query(StockData).filter(StockData.id == stock_id).first()

    @staticmethod
    def get_all(
        db: Session,
        skip: int = 0,
        limit: Optional[int] = 100,
        trade_code: Optional[str] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
    ) -> Tuple[List[StockData], int]:
        """
        Get all stock data with optional filtering and pagination
        Returns: (data list, total count)
        
        Args:
            limit: If None, returns all records without pagination
        """
        query = db.query(StockData)

        # Apply filters
        filters = []
        if trade_code:
            filters.append(StockData.trade_code == trade_code)
        if start_date:
            filters.append(StockData.date >= start_date)
        if end_date:
            filters.append(StockData.date <= end_date)

        if filters:
            query = query.filter(and_(*filters))

        # Get total count before pagination
        total = query.count()

        # Apply ordering - default sort by ID ascending
        query = query.order_by(StockData.id)
        
        # Apply pagination only if limit is specified
        if limit is not None:
            query = query.offset(skip).limit(limit)
        else:
            # If no limit, still apply offset if needed (though typically skip=0 when limit=None)
            if skip > 0:
                query = query.offset(skip)
        
        data = query.all()
        return data, total

    @staticmethod
    def update(
        db: Session, stock_id: int, stock_data: StockDataUpdate
    ) -> Optional[StockData]:
        """Update stock data record"""
        db_stock = StockDataCRUD.get_by_id(db, stock_id)
        if not db_stock:
            return None

        update_data = stock_data.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_stock, field, value)

        db.add(db_stock)
        db.commit()
        db.refresh(db_stock)
        return db_stock

    @staticmethod
    def delete(db: Session, stock_id: int) -> bool:
        """Delete stock data record"""
        db_stock = StockDataCRUD.get_by_id(db, stock_id)
        if not db_stock:
            return False

        db.delete(db_stock)
        db.commit()
        return True

    @staticmethod
    def get_trade_codes(db: Session) -> List[str]:
        """Get all unique trade codes"""
        codes = db.query(StockData.trade_code).distinct().all()
        return [code[0] for code in codes if code[0]]

    @staticmethod
    def get_chart_data(
        db: Session, trade_code: Optional[str] = None, limit: int = 365
    ) -> List[StockData]:
        """Get data for charts (recent data sorted by date)"""
        query = db.query(StockData)
        if trade_code:
            query = query.filter(StockData.trade_code == trade_code)
        return query.order_by(StockData.date).limit(limit).all()
