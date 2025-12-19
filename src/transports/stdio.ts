import "dotenv/config";
import { API_DOMAINS } from "@/config";
import { connectionsBySessionId, globalSessionId } from "@/mcp/connections";
import { mcpServer } from "@/mcp/index";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import axios from "axios";

const transport = new StdioServerTransport();

(async () => {
  try {
    const sellerEmail = process.env.SELLER_EMAIL;
    const sellerPassword = process.env.SELLER_PASSWORD;

    if (!sellerEmail || !sellerPassword) {
      throw new Error("Seller email and password is required in ENV");
    }

    console.log("Attempting login with email:", sellerEmail);
    console.log("Password length:", sellerPassword.length);
    console.log("API URL:", `${API_DOMAINS.SHIPROCKET}/v1/external/auth/login`);

    const url = `${API_DOMAINS.SHIPROCKET}/v1/external/auth/login`;
    const requestPayload = { email: sellerEmail, password: sellerPassword };
    console.log("Request payload:", { email: sellerEmail, password: "***" });
    
    const data = (
      await axios.post(url, requestPayload, {
        headers: {
          "Content-Type": "application/json",
        },
      })
    ).data;

    const sellerToken = data.token as string;

    connectionsBySessionId[globalSessionId] = { transport, sellerToken };
    await mcpServer.connect(transport);
  } catch (err) {
    if (err instanceof axios.AxiosError) {
      console.error({
        success: false,
        error: err.response?.data,
      });
    } else if (err instanceof Error) {
      console.error({
        success: false,
        error: err.message,
      });
    }

    process.exit(1);
  }
})();
