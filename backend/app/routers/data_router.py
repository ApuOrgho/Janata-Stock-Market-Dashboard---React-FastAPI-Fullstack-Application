"""
REST API routes for stock data CRUD operations
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import date
from typing import Optional, List
import logging

from app.db import get_db
from app.models import StockData
from app.schemas import (
    StockDataCreate,
    StockDataUpdate,
    StockDataResponse,
    PaginatedResponse,
    ChartDataResponse,
)
from app.crud import StockDataCRUD

router = APIRouter(prefix="/data", tags=["stock-data"])
logger = logging.getLogger(__name__)


@router.get("/", response_model=PaginatedResponse)
def get_all_data(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=0, le=10000),
    trade_code: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    all: bool = Query(False, description="Return all records without pagination"),
    db: Session = Depends(get_db),
):
    """
    Get all stock data with pagination and optional filtering
    
    - **page**: Page number (default: 1, ignored if all=true)
    - **page_size**: Records per page (default: 50, max: 10000, set to 0 or use all=true to get all records)
    - **trade_code**: Filter by trade code (optional)
    - **start_date**: Filter from date (optional, format: YYYY-MM-DD)
    - **end_date**: Filter to date (optional, format: YYYY-MM-DD)
    - **all**: If true, returns all records without pagination (default: false)
    """
    # If all=true or page_size=0, return all records
    if all or page_size == 0:
        skip = 0
        limit = None  # No limit
    else:
        skip = (page - 1) * page_size
        limit = page_size

    data, total = StockDataCRUD.get_all(
        db,
        skip=skip,
        limit=limit,
        trade_code=trade_code,
        start_date=start_date,
        end_date=end_date,
    )

    # Calculate pages only if pagination is used
    if all or page_size == 0:
        pages = 1
        page = 1
        page_size = total
    else:
        pages = (total + page_size - 1) // page_size

    # Serialize data with error handling
    serialized_data = []
    for record in data:
        try:
            serialized_data.append(StockDataResponse.from_orm(record))
        except Exception as e:
            logger.warning(f"Error serializing record {record.id}: {str(e)}")
            # Skip invalid records instead of failing entire request
            continue
    
    return PaginatedResponse(
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
        data=serialized_data,
    )


@router.get("/trade-codes/list", response_model=List[str])
def get_trade_codes(db: Session = Depends(get_db)):
    """Get all unique trade codes available in database"""
    try:
        codes = StockDataCRUD.get_trade_codes(db)
        return sorted(codes) if codes else []
    except Exception as e:
        logger.error(f"Error fetching trade codes: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching trade codes: {str(e)}")


@router.get("/trade-code/{trade_code}", response_model=List[StockDataResponse])
def get_all_by_trade_code(
    trade_code: str,
    db: Session = Depends(get_db)
):
    """Get all stock data records for a specific trade code"""
    try:
        data, total = StockDataCRUD.get_all(
            db,
            skip=0,
            limit=None,  # No limit - get all records
            trade_code=trade_code,
            start_date=None,
            end_date=None,
        )
        
        if not data:
            return []  # Return empty array instead of 404 for better UX
        
        # Serialize with error handling
        serialized_data = []
        for record in data:
            try:
                serialized_data.append(StockDataResponse.from_orm(record))
            except Exception as e:
                logger.warning(f"Error serializing record {record.id}: {str(e)}")
                continue
        
        return serialized_data
    except Exception as e:
        logger.error(f"Error fetching data for trade code {trade_code}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching data: {str(e)}")


@router.get("/chart-data/{trade_code}", response_model=List[ChartDataResponse])
def get_chart_data(
    trade_code: str, limit: int = Query(365, ge=1, le=1000), db: Session = Depends(get_db)
):
    """Get chart data for a specific trade code"""
    try:
        data = StockDataCRUD.get_chart_data(db, trade_code=trade_code, limit=limit)
        if not data:
            return []  # Return empty array instead of 404 for better UX
        # Serialize with error handling
        serialized_chart_data = []
        for record in data:
            try:
                serialized_chart_data.append(ChartDataResponse.from_orm(record))
            except Exception as e:
                logger.warning(f"Error serializing chart record {record.id}: {str(e)}")
                continue
        return serialized_chart_data
    except Exception as e:
        logger.error(f"Error fetching chart data: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching chart data: {str(e)}")


@router.get("/{data_id}", response_model=StockDataResponse)
def get_data(data_id: int, db: Session = Depends(get_db)):
    """Get a single stock record by ID"""
    try:
        db_stock = StockDataCRUD.get_by_id(db, data_id)
        if not db_stock:
            raise HTTPException(status_code=404, detail="Stock data not found")
        return StockDataResponse.from_orm(db_stock)
    except Exception as e:
        logger.error(f"Error fetching record {data_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching record: {str(e)}")


@router.post("/", response_model=StockDataResponse, status_code=201)
def create_data(stock_data: StockDataCreate, db: Session = Depends(get_db)):
    """Create a new stock data record"""
    try:
        db_stock = StockDataCRUD.create(db, stock_data)
        logger.info(f"Created stock record: {db_stock.id}")
        return StockDataResponse.from_orm(db_stock)
    except Exception as e:
        logger.error(f"Error creating stock data: {str(e)}")
        raise HTTPException(status_code=400, detail="Error creating record")


@router.put("/{data_id}", response_model=StockDataResponse)
def update_data(
    data_id: int, stock_data: StockDataUpdate, db: Session = Depends(get_db)
):
    """Update a stock data record"""
    db_stock = StockDataCRUD.update(db, data_id, stock_data)
    if not db_stock:
        raise HTTPException(status_code=404, detail="Stock data not found")
    logger.info(f"Updated stock record: {data_id}")
    return StockDataResponse.from_orm(db_stock)


@router.delete("/{data_id}", status_code=204)
def delete_data(data_id: int, db: Session = Depends(get_db)):
    """Delete a stock data record"""
    success = StockDataCRUD.delete(db, data_id)
    if not success:
        raise HTTPException(status_code=404, detail="Stock data not found")
    logger.info(f"Deleted stock record: {data_id}")
