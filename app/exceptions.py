class StockToolError(Exception):
    pass


class MissingAPIKeyError(StockToolError):
    pass


class ExternalAPIError(StockToolError):
    pass


class LLMError(StockToolError):
    pass


class InvalidToolInputError(StockToolError):
    pass
