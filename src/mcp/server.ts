#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { config } from 'dotenv';
import { HealthHubFacade } from '../domain/facade/SimpleFacade.js';
import { ExerciseDBAdapter } from '../providers/exercises/ExerciseDBAdapter.js';
import { WgerAdapter } from '../providers/exercises/WgerAdapter.js';
import { USDAAdapter } from '../providers/foods/USDAAdapter.js';
import { OpenFoodFactsAdapter } from '../providers/foods/OpenFoodFactsAdapter.js';
import { StravaAdapter } from '../providers/fitness/StravaAdapter.js';
import { ChronometerAdapter } from '../providers/fitness/ChronometerAdapter.js';
import { MyFitnessPalAdapter } from '../providers/fitness/MyFitnessPalAdapter.js';
import { GoogleSheetsAdapter } from '../providers/fitness/GoogleSheetsAdapter.js';
import { FitbitAdapter } from '../providers/fitness/FitbitAdapter.js';
import { TrainingPeaksAdapter } from '../providers/fitness/TrainingPeaksAdapter.js';
import { LoseItAdapter } from '../providers/fitness/LoseItAdapter.js';
import { NutritionixAdapter } from '../providers/fitness/NutritionixAdapter.js';
import { tools, executeTool } from './tools/index.js';

// Load environment variables
config();

// Initialize providers and facade
const exerciseProviders = [
  new ExerciseDBAdapter(process.env.EXERCISEDB_API_KEY),
  new WgerAdapter(),
];

const foodProviders = [
  new USDAAdapter(process.env.USDA_API_KEY),
  new OpenFoodFactsAdapter(),
];

// Initialize fitness app adapters (optional)
const stravaAdapter = process.env.STRAVA_ACCESS_TOKEN 
  ? new StravaAdapter(process.env.STRAVA_ACCESS_TOKEN)
  : undefined;

const chronometerAdapter = process.env.CRONOMETER_API_KEY
  ? new ChronometerAdapter(process.env.CRONOMETER_API_KEY)
  : undefined;

const myFitnessPalAdapter = process.env.MFP_ACCESS_TOKEN
  ? new MyFitnessPalAdapter(process.env.MFP_ACCESS_TOKEN)
  : undefined;

const googleSheetsAdapter = process.env.GOOGLE_SHEETS_TOKEN
  ? new GoogleSheetsAdapter(process.env.GOOGLE_SHEETS_TOKEN, process.env.GOOGLE_SHEETS_ID)
  : undefined;

const fitbitAdapter = process.env.FITBIT_ACCESS_TOKEN
  ? new FitbitAdapter(process.env.FITBIT_ACCESS_TOKEN)
  : undefined;

const trainingPeaksAdapter = process.env.TRAININGPEAKS_ACCESS_TOKEN
  ? new TrainingPeaksAdapter(process.env.TRAININGPEAKS_ACCESS_TOKEN)
  : undefined;

const loseItAdapter = process.env.LOSEIT_ACCESS_TOKEN
  ? new LoseItAdapter(process.env.LOSEIT_ACCESS_TOKEN)
  : undefined;

const nutritionixAdapter = (process.env.NUTRITIONIX_APP_ID && process.env.NUTRITIONIX_API_KEY)
  ? new NutritionixAdapter(process.env.NUTRITIONIX_APP_ID, process.env.NUTRITIONIX_API_KEY)
  : undefined;

const facade = new HealthHubFacade(
  exerciseProviders, 
  foodProviders,
  stravaAdapter,
  chronometerAdapter,
  myFitnessPalAdapter,
  googleSheetsAdapter,
  fitbitAdapter,
  trainingPeaksAdapter,
  loseItAdapter,
  nutritionixAdapter
);

// Create MCP server
const server = new Server(
  {
    name: 'fitness-hub',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: tools.map(tool => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
    })),
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    const result = await executeTool(facade, name, args || {});
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error: any) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start server with stdio transport
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  // Log to stderr so it doesn't interfere with stdio protocol
  console.error('Fitness Hub MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
