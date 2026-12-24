from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

mcp = MCPServer("railway")
late = {2115: 0, 2140: 12, 2205: 0, 2230: 4}

@mcp.tool()
def get_train(number: int) -> str:
    """How late one train is tonight."""
    if number not in late:
        raise ToolError(f"There is no train {number}.")
    return f"Train {number} is {late[number]} minutes late."

mcp.run(transport="stdio")
