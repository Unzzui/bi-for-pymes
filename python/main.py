#!/usr/bin/env python3
"""
DataQuality BI Platform - Professional Data Processing System
Main entry point for intelligent Excel/CSV processing with automatic dashboard generation

Usage:
    python main.py --file path/to/file.xlsx --org-id demo --user-id admin@demo.com
    python main.py --file uploads/test-data/ventas.xlsx --org-id demo --user-id admin@demo.com --verbose
"""

import argparse
import json
import sys
import os
from pathlib import Path

# Add project root to Python path
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

from python.core import Config, DataProcessor
from python.utils.logger import setup_logging, get_logger

def main():
    """Main entry point"""
    parser = argparse.ArgumentParser(
        description='DataQuality BI Platform - Professional Data Processing System',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  %(prog)s --file uploads/test-data/ventas.xlsx --org-id demo --user-id admin@demo.com
  %(prog)s --file data/costos.xlsx --org-id myorg --user-id user123 --verbose
  %(prog)s --file report.csv --org-id company1 --user-id analyst@company.com --log-file logs/processing.log
        """
    )
    
    # Required arguments
    parser.add_argument('--file', required=True, help='Path to Excel/CSV file to process')
    parser.add_argument('--org-id', required=True, help='Organization ID')
    parser.add_argument('--user-id', required=True, help='User ID')
    
    # Optional arguments
    parser.add_argument('--verbose', '-v', action='store_true', help='Enable verbose logging')
    parser.add_argument('--log-file', help='Path to log file (optional)')
    parser.add_argument('--config', help='Path to custom config file (optional)')
    parser.add_argument('--output-format', choices=['json', 'summary'], default='json', 
                       help='Output format (default: json)')
    
    args = parser.parse_args()
    
    try:
        # Setup logging
        log_level = 'DEBUG' if args.verbose else 'INFO'
        setup_logging(level=log_level, log_file=args.log_file)
        logger = get_logger(__name__)
        
        logger.info("=" * 70)
        logger.info("DataQuality BI Platform - Professional Data Processing System")
        logger.info("=" * 70)
        logger.info(f"Processing file: {args.file}")
        logger.info(f"Organization: {args.org_id}")
        logger.info(f"User: {args.user_id}")
        
        # Initialize system
        config = Config()
        processor = DataProcessor(config)
        
        # Validate file path
        file_path = Path(args.file)
        if not file_path.exists():
            logger.error(f"File not found: {args.file}")
            return 1
        
        # Process file
        result = processor.process_file(str(file_path), args.org_id, args.user_id)
        
        # Output results
        if args.output_format == 'json':
            print(json.dumps(result.to_dict(), indent=2, ensure_ascii=False, default=str))
        else:
            print_summary(result)
        
        # Return appropriate exit code
        return 0 if result.success else 1
        
    except KeyboardInterrupt:
        logger.info("Processing interrupted by user")
        return 130
    except Exception as e:
        logger.error(f"Fatal error: {e}")
        if args.verbose:
            import traceback
            logger.error(f"Traceback: {traceback.format_exc()}")
        return 1

def print_summary(result):
    """Print human-readable summary"""
    print("\n" + "=" * 60)
    print("PROCESSING SUMMARY")
    print("=" * 60)
    
    if result.success:
        print("✅ SUCCESS: File processed successfully")
        print(f"\n📊 RESULTS:")
        print(f"   • File ID: {result.file_id}")
        print(f"   • Processing time: {result.total_processing_time:.2f}s")
        print(f"   • Sheets processed: {result.sheets_processed}")
        print(f"   • Total rows: {result.total_rows_processed:,}")
        print(f"   • Datasets created: {len(result.datasets_created)}")
        print(f"   • KPIs calculated: {len(result.kpis_calculated)}")
        print(f"   • Charts generated: {len(result.charts_generated)}")
        print(f"   • Dashboards created: {len(result.dashboards_created)}")
        print(f"   • Insights generated: {len(result.insights_generated)}")
        
        print(f"\n🎯 CATEGORIES DETECTED:")
        for category in result.categories_detected:
            print(f"   • {category.title()}")
        
        print(f"\n📈 QUALITY SCORE: {result.overall_quality_score:.1f}%")
        
        if result.warnings:
            print(f"\n⚠️  WARNINGS:")
            for warning in result.warnings:
                print(f"   • {warning}")
        
        if result.recommendations:
            print(f"\n💡 RECOMMENDATIONS:")
            for rec in result.recommendations:
                print(f"   • {rec}")
    else:
        print("❌ FAILED: File processing failed")
        print(f"   Error: {result.error_message}")
        
        if result.warnings:
            print(f"\n⚠️  WARNINGS:")
            for warning in result.warnings:
                print(f"   • {warning}")
    
    print("=" * 60)

if __name__ == '__main__':
    exit(main())