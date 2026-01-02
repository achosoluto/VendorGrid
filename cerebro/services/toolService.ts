import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";

/**
 * ToolService - Abstraction layer for MCP tool execution.
 * Integrates with live Model Context Protocol (MCP) servers via the official SDK.
 */
export class ToolService {
  private static instance: ToolService;
  private client: Client | null = null;
  private isConnected: boolean = false;

  private constructor() { }

  static getInstance(): ToolService {
    if (!ToolService.instance) {
      ToolService.instance = new ToolService();
    }
    return ToolService.instance;
  }

  /**
   * Initializes the MCP connection if not already connected.
   * Assumes a local MCP server is proxied via /mcp/sse.
   */
  async ensureConnection() {
    if (this.isConnected && this.client) {
      return;
    }

    console.log('[ToolService] Establishing MCP connection...');
    try {
      const transport = new SSEClientTransport(new URL("/mcp/sse", window.location.href));

      this.client = new Client(
        {
          name: "cerebro-client",
          version: "1.0.0",
        },
        {
          capabilities: {},
        }
      );

      await this.client.connect(transport);
      this.isConnected = true;
      console.log('[ToolService] MCP Connection established.');
    } catch (error) {
      console.error('[ToolService] Failed to connect to MCP server:', error);
      this.isConnected = false;
      // We don't throw here to allow fallback behavior if needed, 
      // but execution will likely fail later if connection is required.
    }
  }

  /**
   * Executes an MCP tool call via the real SDK.
   * @param serverName - Ignored in simple 1-server setup, or typically maps to handling multiple clients.
   *                     For V1, assuming all tools are available on the primary connection.
   * @param toolName - The tool name to execute (e.g., 'playwright.navigate')
   * @param args - Arguments for the tool
   * @returns Promise resolving to the tool response
   */
  async executeMCPTool(serverName: string, toolName: string, args: any): Promise<any> {
    await this.ensureConnection();

    if (!this.isConnected || !this.client) {
      console.warn('[ToolService] MCP disconnected. Returning mock error.');
      return { error: 'MCP Server not connected. Please ensure the local server is running at port 8001.' };
    }

    console.log(`[ToolService] Executing real tool: ${toolName}`, args);

    try {
      // Note: The structure of toolName might need adjustment depending on how the server exposes it.
      // Often servers prefix tools or just use the name directly.
      // For now, we assume 'toolName' is passed exactly as the server expects (e.g., 'browser_action').

      // Map 'serverName' + 'toolName' to what the server likely exposes if needed.
      // For this implementation, we will pass toolName directly.

      const result = await this.client.callTool({
        name: toolName,
        arguments: args
      });

      return result;
    } catch (error) {
      console.error(`[ToolService] Error executing tool ${toolName}:`, error);
      return { error: `Failed to execute ${toolName}: ${error instanceof Error ? error.message : 'Unknown error'}` };
    }
  }
}

export const toolService = ToolService.getInstance();