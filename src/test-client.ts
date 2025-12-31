import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { spawn } from "child_process";

async function testMCPServer() {
  console.log("🚀 Starting MCP Server Test...\n");

  // Spawn the MCP server process
  const serverProcess = spawn("node", ["dist/index.js"], {
    stdio: ["pipe", "pipe", "inherit"],
    env: { ...process.env },
  });

  // Create client transport
  const transport = new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"],
    env: process.env as Record<string, string>,
  });

  const client = new Client(
    {
      name: "test-client",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  try {
    // Connect to server
    await client.connect(transport);
    console.log("✅ Connected to MCP Server\n");

    // Test 1: List all tools
    console.log("📋 Test 1: Listing all available tools...");
    const toolsResponse = await client.listTools();
    console.log(`Found ${toolsResponse.tools.length} tools:\n`);
    
    // Show first 5 tools as sample
    toolsResponse.tools.slice(0, 5).forEach((tool, index) => {
      console.log(`  ${index + 1}. ${tool.name}`);
      console.log(`     ${tool.description}\n`);
    });
    console.log(`  ... and ${toolsResponse.tools.length - 5} more tools\n`);

    // Test 2: Try to get location (simple test that doesn't require much data)
    console.log("🔍 Test 2: Testing locations_get_location tool...");
    try {
      const locationId = process.env.GHL_LOCATION_ID;
      if (locationId) {
        const result = await client.callTool({
          name: "locations_get_location",
          arguments: {
            locationId: locationId,
          },
        });
        console.log("✅ Location tool response received");
        const content = result.content as Array<{ type: string; text: string }>;
        console.log("Response preview:", JSON.stringify(content[0], null, 2).substring(0, 200) + "...\n");
      }
    } catch (error: any) {
      console.log("⚠️  Location test failed (this is okay if API key is invalid):", error.message);
    }

    // Test 3: List pipelines
    console.log("🔍 Test 3: Testing opportunities_get_pipelines tool...");
    try {
      const locationId = process.env.GHL_LOCATION_ID;
      if (locationId) {
        const result = await client.callTool({
          name: "opportunities_get_pipelines",
          arguments: {
            locationId: locationId,
          },
        });
        console.log("✅ Pipelines tool response received");
        const content = result.content as Array<{ type: string; text: string }>;
        console.log("Response preview:", JSON.stringify(content[0], null, 2).substring(0, 200) + "...\n");
      }
    } catch (error: any) {
      console.log("⚠️  Pipelines test failed:", error.message);
    }

    console.log("\n✅ All tests completed!");
    console.log("\n💡 Tip: You can test individual tools by calling them with proper arguments");

  } catch (error: any) {
    console.error("❌ Test failed:", error.message);
    console.error(error);
  } finally {
    await client.close();
    serverProcess.kill();
  }
}

testMCPServer().catch(console.error);

