import re
import jsonschema
from typing import Any, Dict, Optional

def validate_email(email: str) -> bool:
    email_regex = r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'
    return re.match(email_regex, email) is not None

def validate_phone_number(phone: str) -> bool:
    phone_regex = r'^(\+\d{1,3}[- ]?)?\d{10}$'
    return re.match(phone_regex, phone) is not None

def validate_json_schema(data: Dict, schema: Dict) -> Optional[str]:
    try:
        jsonschema.validate(instance=data, schema=schema)
        return None
    except jsonschema.exceptions.ValidationError as err:
        return str(err)
