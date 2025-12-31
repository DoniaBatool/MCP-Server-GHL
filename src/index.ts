import "dotenv/config";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import axios, { AxiosInstance } from "axios";

const GHL_API_BASE = "https://services.leadconnectorhq.com";

interface GHLConfig {
  apiKey: string;
  locationId: string;
}

class GoHighLevelMCP {
  private server: Server;
  private axiosInstance: AxiosInstance;
  private config: GHLConfig;

  constructor(config: GHLConfig) {
    this.config = config;
    this.server = new Server(
      {
        name: "gohighlevel-complete-mcp-server",
        version: "3.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    // Determine if it's a JWT token or API key
    // JWT tokens have 3 parts separated by dots (header.payload.signature)
    const isJWT = config.apiKey.includes('.') && config.apiKey.split('.').length === 3;
    
    // GoHighLevel API accepts both formats with Bearer prefix
    // Sub-account API keys also use Bearer token format
    const authHeader = `Bearer ${config.apiKey}`;

    this.axiosInstance = axios.create({
      baseURL: GHL_API_BASE,
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
        "Version": "2021-07-28", // GoHighLevel API version header (required)
      },
    });

    this.setupToolHandlers();
    
    this.server.onerror = (error) => console.error("[MCP Error]", error);
    process.on("SIGINT", async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        // ==================== OFFICIAL 21 TOOLS ====================
        
        // Calendar Tools (2)
        {
          name: "calendars_get_calendar_events",
          description: "Get calendar events using userId, groupId, or calendarId",
          inputSchema: {
            type: "object",
            properties: {
              userId: { type: "string" },
              groupId: { type: "string" },
              calendarId: { type: "string" },
              startDate: { type: "string", description: "ISO format" },
              endDate: { type: "string", description: "ISO format" },
            },
          },
        },
        {
          name: "calendars_get_appointment_notes",
          description: "Retrieve notes for a specific appointment",
          inputSchema: {
            type: "object",
            properties: {
              eventId: { type: "string", description: "Event ID" },
            },
            required: ["eventId"],
          },
        },

        // Contact Tools (9)
        {
          name: "contacts_create_contact",
          description: "Create a new contact",
          inputSchema: {
            type: "object",
            properties: {
              firstName: { type: "string" },
              lastName: { type: "string" },
              email: { type: "string" },
              phone: { type: "string" },
              tags: { type: "array", items: { type: "string" } },
              customFields: { type: "object" },
            },
          },
        },
        {
          name: "contacts_get_contact",
          description: "Fetch contact details by ID",
          inputSchema: {
            type: "object",
            properties: {
              contactId: { type: "string" },
            },
            required: ["contactId"],
          },
        },
        {
          name: "contacts_get_contacts",
          description: "Fetch all contacts with filters",
          inputSchema: {
            type: "object",
            properties: {
              limit: { type: "number" },
              query: { type: "string" },
              tags: { type: "array", items: { type: "string" } },
            },
          },
        },
        {
          name: "contacts_update_contact",
          description: "Update existing contact",
          inputSchema: {
            type: "object",
            properties: {
              contactId: { type: "string" },
              firstName: { type: "string" },
              lastName: { type: "string" },
              email: { type: "string" },
              phone: { type: "string" },
              customFields: { type: "object" },
            },
            required: ["contactId"],
          },
        },
        {
          name: "contacts_upsert_contact",
          description: "Update or create contact",
          inputSchema: {
            type: "object",
            properties: {
              email: { type: "string" },
              phone: { type: "string" },
              firstName: { type: "string" },
              lastName: { type: "string" },
              tags: { type: "array", items: { type: "string" } },
            },
          },
        },
        {
          name: "contacts_add_tags",
          description: "Add tags to contact",
          inputSchema: {
            type: "object",
            properties: {
              contactId: { type: "string" },
              tags: { type: "array", items: { type: "string" } },
            },
            required: ["contactId", "tags"],
          },
        },
        {
          name: "contacts_remove_tags",
          description: "Remove tags from contact",
          inputSchema: {
            type: "object",
            properties: {
              contactId: { type: "string" },
              tags: { type: "array", items: { type: "string" } },
            },
            required: ["contactId", "tags"],
          },
        },
        {
          name: "contacts_get_all_tasks",
          description: "Get all tasks for a contact",
          inputSchema: {
            type: "object",
            properties: {
              contactId: { type: "string" },
            },
            required: ["contactId"],
          },
        },
        {
          name: "contacts_delete_contact",
          description: "Delete a contact",
          inputSchema: {
            type: "object",
            properties: {
              contactId: { type: "string" },
            },
            required: ["contactId"],
          },
        },

        // Conversation Tools (3)
        {
          name: "conversations_search_conversation",
          description: "Search/filter conversations",
          inputSchema: {
            type: "object",
            properties: {
              contactId: { type: "string" },
              assignedTo: { type: "string" },
              status: { type: "string", enum: ["all", "read", "unread"] },
            },
          },
        },
        {
          name: "conversations_get_messages",
          description: "Get messages by conversation ID",
          inputSchema: {
            type: "object",
            properties: {
              conversationId: { type: "string" },
              limit: { type: "number" },
            },
            required: ["conversationId"],
          },
        },
        {
          name: "conversations_send_message",
          description: "Send message to conversation",
          inputSchema: {
            type: "object",
            properties: {
              conversationId: { type: "string" },
              type: { type: "string", enum: ["SMS", "Email", "WhatsApp"] },
              message: { type: "string" },
            },
            required: ["conversationId", "type", "message"],
          },
        },

        // Location Tools (2)
        {
          name: "locations_get_location",
          description: "Get location details",
          inputSchema: {
            type: "object",
            properties: {
              locationId: { type: "string" },
            },
            required: ["locationId"],
          },
        },
        {
          name: "locations_get_custom_fields",
          description: "Get custom field definitions",
          inputSchema: {
            type: "object",
            properties: {
              locationId: { type: "string" },
            },
            required: ["locationId"],
          },
        },

        // Opportunity Tools (4)
        {
          name: "opportunities_search_opportunity",
          description: "Search opportunities",
          inputSchema: {
            type: "object",
            properties: {
              pipelineId: { type: "string" },
              pipelineStageId: { type: "string" },
              status: { type: "string" },
            },
          },
        },
        {
          name: "opportunities_get_pipelines",
          description: "Get all pipelines",
          inputSchema: {
            type: "object",
            properties: {
              locationId: { type: "string" },
            },
            required: ["locationId"],
          },
        },
        {
          name: "opportunities_get_opportunity",
          description: "Get opportunity by ID",
          inputSchema: {
            type: "object",
            properties: {
              opportunityId: { type: "string" },
            },
            required: ["opportunityId"],
          },
        },
        {
          name: "opportunities_update_opportunity",
          description: "Update opportunity",
          inputSchema: {
            type: "object",
            properties: {
              opportunityId: { type: "string" },
              name: { type: "string" },
              pipelineStageId: { type: "string" },
              status: { type: "string" },
              monetaryValue: { type: "number" },
            },
            required: ["opportunityId"],
          },
        },

        // Payment Tools (2)
        {
          name: "payments_get_order_by_id",
          description: "Get payment order details",
          inputSchema: {
            type: "object",
            properties: {
              orderId: { type: "string" },
            },
            required: ["orderId"],
          },
        },
        {
          name: "payments_list_transactions",
          description: "List transactions",
          inputSchema: {
            type: "object",
            properties: {
              locationId: { type: "string" },
              limit: { type: "number" },
              startDate: { type: "string" },
              endDate: { type: "string" },
            },
          },
        },

        // ==================== ADDITIONAL MANAGEMENT TOOLS ====================

        // Pipeline Management Tools
        {
          name: "pipelines_create_pipeline",
          description: "Create a new pipeline with stages",
          inputSchema: {
            type: "object",
            properties: {
              name: { type: "string", description: "Pipeline name" },
              stages: {
                type: "array",
                items: { type: "string" },
                description: "Array of stage names"
              }
            },
            required: ["name", "stages"],
          },
        },
        {
          name: "pipelines_update_pipeline",
          description: "Update pipeline details",
          inputSchema: {
            type: "object",
            properties: {
              pipelineId: { type: "string" },
              name: { type: "string" },
            },
            required: ["pipelineId", "name"],
          },
        },
        {
          name: "pipelines_delete_pipeline",
          description: "Delete a pipeline",
          inputSchema: {
            type: "object",
            properties: {
              pipelineId: { type: "string" },
            },
            required: ["pipelineId"],
          },
        },
        {
          name: "pipelines_list_pipelines",
          description: "List all pipelines",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },

        // Stage Management Tools
        {
          name: "stages_create_stage",
          description: "Create a stage in pipeline",
          inputSchema: {
            type: "object",
            properties: {
              pipelineId: { type: "string" },
              name: { type: "string" },
              position: { type: "number" },
            },
            required: ["pipelineId", "name"],
          },
        },
        {
          name: "stages_update_stage",
          description: "Update stage details",
          inputSchema: {
            type: "object",
            properties: {
              pipelineId: { type: "string" },
              stageId: { type: "string" },
              name: { type: "string" },
              position: { type: "number" },
            },
            required: ["pipelineId", "stageId", "name"],
          },
        },
        {
          name: "stages_delete_stage",
          description: "Delete a stage",
          inputSchema: {
            type: "object",
            properties: {
              pipelineId: { type: "string" },
              stageId: { type: "string" },
            },
            required: ["pipelineId", "stageId"],
          },
        },

        // Workflow Management Tools
        {
          name: "workflows_create_workflow",
          description: "Create a new workflow with triggers and actions",
          inputSchema: {
            type: "object",
            properties: {
              name: { type: "string" },
              trigger: { 
                type: "object",
                description: "Trigger configuration (e.g., {type: 'contact_created'})"
              },
              actions: {
                type: "array",
                description: "Array of actions to perform",
                items: { type: "object" }
              },
              status: { type: "string", enum: ["active", "inactive"], default: "active" },
            },
            required: ["name", "trigger", "actions"],
          },
        },
        {
          name: "workflows_update_workflow",
          description: "Update workflow configuration",
          inputSchema: {
            type: "object",
            properties: {
              workflowId: { type: "string" },
              name: { type: "string" },
              trigger: { type: "object" },
              actions: { type: "array", items: { type: "object" } },
              status: { type: "string", enum: ["active", "inactive"] },
            },
            required: ["workflowId"],
          },
        },
        {
          name: "workflows_delete_workflow",
          description: "Delete a workflow",
          inputSchema: {
            type: "object",
            properties: {
              workflowId: { type: "string" },
            },
            required: ["workflowId"],
          },
        },
        {
          name: "workflows_list_workflows",
          description: "List all workflows",
          inputSchema: {
            type: "object",
            properties: {
              status: { type: "string", enum: ["all", "active", "inactive"] },
            },
          },
        },

        // Custom Fields Management Tools
        {
          name: "custom_fields_create",
          description: "Create a custom field",
          inputSchema: {
            type: "object",
            properties: {
              name: { type: "string" },
              dataType: {
                type: "string",
                enum: ["TEXT", "LARGE_TEXT", "NUMBER", "CHECKBOX", "DATE", "PHONE", "EMAIL", "MONETARY"],
                description: "Field data type"
              },
              position: { type: "number" },
              placeholder: { type: "string" },
              isRequired: { type: "boolean" },
            },
            required: ["name", "dataType"],
          },
        },
        {
          name: "custom_fields_update",
          description: "Update custom field",
          inputSchema: {
            type: "object",
            properties: {
              fieldId: { type: "string" },
              name: { type: "string" },
              placeholder: { type: "string" },
              isRequired: { type: "boolean" },
            },
            required: ["fieldId"],
          },
        },
        {
          name: "custom_fields_delete",
          description: "Delete custom field",
          inputSchema: {
            type: "object",
            properties: {
              fieldId: { type: "string" },
            },
            required: ["fieldId"],
          },
        },
        {
          name: "custom_fields_list",
          description: "List all custom fields",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },

        // Email Template Tools
        {
          name: "templates_create_email",
          description: "Create email template",
          inputSchema: {
            type: "object",
            properties: {
              name: { type: "string" },
              subject: { type: "string" },
              body: { type: "string", description: "HTML content" },
            },
            required: ["name", "subject", "body"],
          },
        },
        {
          name: "templates_update_email",
          description: "Update email template",
          inputSchema: {
            type: "object",
            properties: {
              templateId: { type: "string" },
              name: { type: "string" },
              subject: { type: "string" },
              body: { type: "string" },
            },
            required: ["templateId"],
          },
        },
        {
          name: "templates_delete_email",
          description: "Delete email template",
          inputSchema: {
            type: "object",
            properties: {
              templateId: { type: "string" },
            },
            required: ["templateId"],
          },
        },
        {
          name: "templates_list_email",
          description: "List email templates",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },

        // SMS Template Tools
        {
          name: "templates_create_sms",
          description: "Create SMS template",
          inputSchema: {
            type: "object",
            properties: {
              name: { type: "string" },
              message: { type: "string", description: "SMS text (max 160 chars)" },
            },
            required: ["name", "message"],
          },
        },
        {
          name: "templates_update_sms",
          description: "Update SMS template",
          inputSchema: {
            type: "object",
            properties: {
              templateId: { type: "string" },
              name: { type: "string" },
              message: { type: "string" },
            },
            required: ["templateId"],
          },
        },
        {
          name: "templates_delete_sms",
          description: "Delete SMS template",
          inputSchema: {
            type: "object",
            properties: {
              templateId: { type: "string" },
            },
            required: ["templateId"],
          },
        },
        {
          name: "templates_list_sms",
          description: "List SMS templates",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        const { name, arguments: args } = request.params;

        // Route to appropriate handler
        if (name.startsWith("calendars_")) return await this.handleCalendar(name, args);
        if (name.startsWith("contacts_")) return await this.handleContact(name, args);
        if (name.startsWith("conversations_")) return await this.handleConversation(name, args);
        if (name.startsWith("locations_")) return await this.handleLocation(name, args);
        if (name.startsWith("opportunities_")) return await this.handleOpportunity(name, args);
        if (name.startsWith("payments_")) return await this.handlePayment(name, args);
        if (name.startsWith("pipelines_")) return await this.handlePipeline(name, args);
        if (name.startsWith("stages_")) return await this.handleStage(name, args);
        if (name.startsWith("workflows_")) return await this.handleWorkflow(name, args);
        if (name.startsWith("custom_fields_")) return await this.handleCustomField(name, args);
        if (name.startsWith("templates_")) return await this.handleTemplate(name, args);

        throw new Error(`Unknown tool: ${name}`);
      } catch (error: any) {
        return {
          content: [{
            type: "text",
            text: `Error: ${error.message}\n${error.response?.data ? JSON.stringify(error.response.data, null, 2) : ''}`,
          }],
        };
      }
    });
  }

  // ==================== HANDLER METHODS ====================

  private async handleCalendar(name: string, args: any) {
    switch (name) {
      case "calendars_get_calendar_events": {
        const params = new URLSearchParams();
        if (args.userId) params.append("userId", args.userId);
        if (args.groupId) params.append("groupId", args.groupId);
        if (args.calendarId) params.append("calendarId", args.calendarId);
        if (args.startDate) params.append("startDate", args.startDate);
        if (args.endDate) params.append("endDate", args.endDate);
        const res = await this.axiosInstance.get(`/calendars/events?${params}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "calendars_get_appointment_notes": {
        const res = await this.axiosInstance.get(`/calendars/events/${args.eventId}/appointments`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      default:
        throw new Error(`Unknown calendar tool: ${name}`);
    }
  }

  private async handleContact(name: string, args: any) {
    switch (name) {
      case "contacts_create_contact": {
        const res = await this.axiosInstance.post(`/contacts/`, {
          locationId: this.config.locationId,
          ...args,
        });
        return { content: [{ type: "text", text: `✅ Contact created!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "contacts_get_contact": {
        const res = await this.axiosInstance.get(`/contacts/${args.contactId}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "contacts_get_contacts": {
        const params = new URLSearchParams({
          locationId: this.config.locationId,
          limit: String(args.limit || 20),
        });
        if (args.query) params.append("query", args.query);
        const res = await this.axiosInstance.get(`/contacts/?${params}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "contacts_update_contact": {
        const { contactId, ...data } = args;
        const res = await this.axiosInstance.put(`/contacts/${contactId}`, data);
        return { content: [{ type: "text", text: `✅ Contact updated!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "contacts_upsert_contact": {
        const res = await this.axiosInstance.post(`/contacts/upsert`, {
          locationId: this.config.locationId,
          ...args,
        });
        return { content: [{ type: "text", text: `✅ Contact upserted!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "contacts_add_tags": {
        const res = await this.axiosInstance.post(`/contacts/${args.contactId}/tags`, { tags: args.tags });
        return { content: [{ type: "text", text: `✅ Tags added!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "contacts_remove_tags": {
        await this.axiosInstance.delete(`/contacts/${args.contactId}/tags`, { data: { tags: args.tags } });
        return { content: [{ type: "text", text: `✅ Tags removed!` }] };
      }
      case "contacts_get_all_tasks": {
        const res = await this.axiosInstance.get(`/contacts/${args.contactId}/tasks`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "contacts_delete_contact": {
        await this.axiosInstance.delete(`/contacts/${args.contactId}`);
        return { content: [{ type: "text", text: `✅ Contact deleted successfully!` }] };
      }
      default:
        throw new Error(`Unknown contact tool: ${name}`);
    }
  }

  private async handleConversation(name: string, args: any) {
    switch (name) {
      case "conversations_search_conversation": {
        const params = new URLSearchParams({ locationId: this.config.locationId });
        if (args.contactId) params.append("contactId", args.contactId);
        if (args.assignedTo) params.append("assignedTo", args.assignedTo);
        if (args.status) params.append("status", args.status);
        const res = await this.axiosInstance.get(`/conversations/search?${params}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "conversations_get_messages": {
        const res = await this.axiosInstance.get(
          `/conversations/${args.conversationId}/messages?limit=${args.limit || 20}`
        );
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "conversations_send_message": {
        const res = await this.axiosInstance.post(`/conversations/${args.conversationId}/messages`, {
          type: args.type,
          message: args.message,
        });
        return { content: [{ type: "text", text: `✅ Message sent!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      default:
        throw new Error(`Unknown conversation tool: ${name}`);
    }
  }

  private async handleLocation(name: string, args: any) {
    switch (name) {
      case "locations_get_location": {
        const res = await this.axiosInstance.get(`/locations/${args.locationId}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "locations_get_custom_fields": {
        const res = await this.axiosInstance.get(`/locations/${args.locationId}/customFields`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      default:
        throw new Error(`Unknown location tool: ${name}`);
    }
  }

  private async handleOpportunity(name: string, args: any) {
    switch (name) {
      case "opportunities_search_opportunity": {
        const params = new URLSearchParams({ locationId: this.config.locationId });
        if (args.pipelineId) params.append("pipelineId", args.pipelineId);
        if (args.pipelineStageId) params.append("pipelineStageId", args.pipelineStageId);
        const res = await this.axiosInstance.get(`/opportunities/search?${params}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "opportunities_get_pipelines": {
        const res = await this.axiosInstance.get(`/opportunities/pipelines?locationId=${args.locationId}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "opportunities_get_opportunity": {
        const res = await this.axiosInstance.get(`/opportunities/${args.opportunityId}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "opportunities_update_opportunity": {
        const { opportunityId, ...data } = args;
        const res = await this.axiosInstance.put(`/opportunities/${opportunityId}`, data);
        return { content: [{ type: "text", text: `✅ Opportunity updated!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      default:
        throw new Error(`Unknown opportunity tool: ${name}`);
    }
  }

  private async handlePayment(name: string, args: any) {
    switch (name) {
      case "payments_get_order_by_id": {
        const res = await this.axiosInstance.get(`/payments/orders/${args.orderId}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "payments_list_transactions": {
        const params = new URLSearchParams({
          locationId: this.config.locationId,
          limit: String(args.limit || 20),
        });
        if (args.startDate) params.append("startDate", args.startDate);
        if (args.endDate) params.append("endDate", args.endDate);
        const res = await this.axiosInstance.get(`/payments/transactions?${params}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      default:
        throw new Error(`Unknown payment tool: ${name}`);
    }
  }

  private async handlePipeline(name: string, args: any) {
    switch (name) {
      case "pipelines_create_pipeline": {
        const res = await this.axiosInstance.post(`/opportunities/pipelines`, {
          locationId: this.config.locationId,
          name: args.name,
          stages: args.stages.map((n: string, i: number) => ({ name: n, position: i })),
        });
        return { content: [{ type: "text", text: `✅ Pipeline created!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "pipelines_update_pipeline": {
        const res = await this.axiosInstance.put(`/opportunities/pipelines/${args.pipelineId}`, {
          name: args.name,
        });
        return { content: [{ type: "text", text: `✅ Pipeline updated!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "pipelines_delete_pipeline": {
        await this.axiosInstance.delete(`/opportunities/pipelines/${args.pipelineId}`);
        return { content: [{ type: "text", text: `✅ Pipeline deleted!` }] };
      }
      case "pipelines_list_pipelines": {
        const res = await this.axiosInstance.get(`/opportunities/pipelines?locationId=${this.config.locationId}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      default:
        throw new Error(`Unknown pipeline tool: ${name}`);
    }
  }

  private async handleStage(name: string, args: any) {
    switch (name) {
      case "stages_create_stage": {
        const res = await this.axiosInstance.post(`/opportunities/pipelines/${args.pipelineId}/stages`, {
          name: args.name,
          position: args.position || 0,
        });
        return { content: [{ type: "text", text: `✅ Stage created!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "stages_update_stage": {
        const res = await this.axiosInstance.put(`/opportunities/pipelines/${args.pipelineId}/stages/${args.stageId}`, {
          name: args.name,
          position: args.position,
        });
        return { content: [{ type: "text", text: `✅ Stage updated!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "stages_delete_stage": {
        await this.axiosInstance.delete(`/opportunities/pipelines/${args.pipelineId}/stages/${args.stageId}`);
        return { content: [{ type: "text", text: `✅ Stage deleted!` }] };
      }
      default:
        throw new Error(`Unknown stage tool: ${name}`);
    }
  }

  private async handleWorkflow(name: string, args: any) {
    switch (name) {
      case "workflows_create_workflow": {
        const res = await this.axiosInstance.post(`/workflows/`, {
          locationId: this.config.locationId,
          name: args.name,
          trigger: args.trigger,
          actions: args.actions,
          status: args.status || "active",
        });
        return { content: [{ type: "text", text: `✅ Workflow created!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "workflows_update_workflow": {
        const { workflowId, ...data } = args;
        const res = await this.axiosInstance.put(`/workflows/${workflowId}`, {
          locationId: this.config.locationId,
          ...data,
        });
        return { content: [{ type: "text", text: `✅ Workflow updated!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "workflows_delete_workflow": {
        await this.axiosInstance.delete(`/workflows/${args.workflowId}`);
        return { content: [{ type: "text", text: `✅ Workflow deleted!` }] };
      }
      case "workflows_list_workflows": {
        const params = new URLSearchParams({ locationId: this.config.locationId });
        if (args.status) params.append("status", args.status);
        const res = await this.axiosInstance.get(`/workflows/?${params}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      default:
        throw new Error(`Unknown workflow tool: ${name}`);
    }
  }

  private async handleCustomField(name: string, args: any) {
    switch (name) {
      case "custom_fields_create": {
        const res = await this.axiosInstance.post(`/locations/${this.config.locationId}/customFields`, {
          name: args.name,
          dataType: args.dataType,
          position: args.position,
          placeholder: args.placeholder,
          isRequired: args.isRequired || false,
        });
        return { content: [{ type: "text", text: `✅ Custom field created!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "custom_fields_update": {
        const { fieldId, ...data } = args;
        const res = await this.axiosInstance.put(`/locations/${this.config.locationId}/customFields/${fieldId}`, data);
        return { content: [{ type: "text", text: `✅ Custom field updated!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "custom_fields_delete": {
        await this.axiosInstance.delete(`/locations/${this.config.locationId}/customFields/${args.fieldId}`);
        return { content: [{ type: "text", text: `✅ Custom field deleted!` }] };
      }
      case "custom_fields_list": {
        const res = await this.axiosInstance.get(`/locations/${this.config.locationId}/customFields`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      default:
        throw new Error(`Unknown custom field tool: ${name}`);
    }
  }

  private async handleTemplate(name: string, args: any) {
    switch (name) {
      case "templates_create_email": {
        const res = await this.axiosInstance.post(`/templates/email`, {
          locationId: this.config.locationId,
          name: args.name,
          subject: args.subject,
          body: args.body,
        });
        return { content: [{ type: "text", text: `✅ Email template created!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "templates_update_email": {
        const { templateId, ...data } = args;
        const res = await this.axiosInstance.put(`/templates/email/${templateId}`, {
          locationId: this.config.locationId,
          ...data,
        });
        return { content: [{ type: "text", text: `✅ Email template updated!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "templates_delete_email": {
        await this.axiosInstance.delete(`/templates/email/${args.templateId}`);
        return { content: [{ type: "text", text: `✅ Email template deleted!` }] };
      }
      case "templates_list_email": {
        const res = await this.axiosInstance.get(`/templates/email?locationId=${this.config.locationId}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      case "templates_create_sms": {
        const res = await this.axiosInstance.post(`/templates/sms`, {
          locationId: this.config.locationId,
          name: args.name,
          message: args.message,
        });
        return { content: [{ type: "text", text: `✅ SMS template created!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "templates_update_sms": {
        const { templateId, ...data } = args;
        const res = await this.axiosInstance.put(`/templates/sms/${templateId}`, {
          locationId: this.config.locationId,
          ...data,
        });
        return { content: [{ type: "text", text: `✅ SMS template updated!\n${JSON.stringify(res.data, null, 2)}` }] };
      }
      case "templates_delete_sms": {
        await this.axiosInstance.delete(`/templates/sms/${args.templateId}`);
        return { content: [{ type: "text", text: `✅ SMS template deleted!` }] };
      }
      case "templates_list_sms": {
        const res = await this.axiosInstance.get(`/templates/sms?locationId=${this.config.locationId}`);
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }
      default:
        throw new Error(`Unknown template tool: ${name}`);
    }
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("GoHighLevel MCP Server running on stdio");
  }
}

// Main entry point
async function main() {
  const apiKey = process.env.GHL_API_KEY;
  const locationId = process.env.GHL_LOCATION_ID;

  if (!apiKey || !locationId) {
    console.error("Error: GHL_API_KEY and GHL_LOCATION_ID environment variables are required");
    console.error("\nPlease set these in your .env file:");
    console.error("GHL_API_KEY=your_jwt_token_here");
    console.error("GHL_LOCATION_ID=your_location_id_here");
    process.exit(1);
  }

  // Basic token format check
  const isJWT = apiKey.includes('.') && apiKey.split('.').length === 3;
  if (!isJWT) {
    console.error("ℹ️  Info: Using sub-account API key format");
    console.error("If you get 'Invalid JWT' errors, you might need to:");
    console.error("1. Use a Private Integration JWT token instead, OR");
    console.error("2. Verify your sub-account API key is correct and has proper permissions");
  }

  const server = new GoHighLevelMCP({ apiKey, locationId });
  await server.start();
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});