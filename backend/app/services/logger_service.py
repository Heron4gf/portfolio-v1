import os
import json
from datetime import datetime, timezone
from pathlib import Path


class LoggerService:
    """Service for logging AI questions and answers to JSONL files by date."""
    
    def __init__(self, logs_dir: str = None):
        """
        Initialize the logger service.
        
        Args:
            logs_dir: Directory to store log files. Defaults to /app/logs
        """
        self.logs_dir = logs_dir or os.getenv("LOGS_DIR", "/app/logs")
        self._ensure_logs_dir()
    
    def _ensure_logs_dir(self):
        """Create logs directory if it doesn't exist."""
        Path(self.logs_dir).mkdir(parents=True, exist_ok=True)
    
    def _get_log_filename(self) -> str:
        """Get the log filename for the current date."""
        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        return f"{self.logs_dir}/{today}.jsonl"
    
    def log_interaction(
        self,
        query: str,
        response: str,
        tool_calls: list = None,
        retry_count: int = 0,
        success: bool = True,
        error: str = None
    ):
        """
        Log an AI interaction to a JSONL file.
        
        Args:
            query: The user's question
            response: The AI's response text
            tool_calls: List of tool calls made (optional)
            retry_count: Number of retries performed
            success: Whether the interaction was successful
            error: Error message if interaction failed
        """
        log_entry = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "query": query,
            "response": response,
            "tool_calls": [tc.model_dump() if hasattr(tc, 'model_dump') else tc for tc in (tool_calls or [])],
            "retry_count": retry_count,
            "success": success,
            "error": error
        }
        
        log_file = self._get_log_filename()
        
        try:
            with open(log_file, "a", encoding="utf-8") as f:
                f.write(json.dumps(log_entry, ensure_ascii=False) + "\n")
        except Exception as e:
            # Fallback to stderr if file write fails
            print(f"Warning: Failed to write to log file: {e}", file=__import__('sys').stderr)


# Global logger instance
logger_service = LoggerService()
