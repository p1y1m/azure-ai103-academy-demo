export type Screen = 'foundry-home' | 'project-menu' | 'project-form' | 'build-home' | 'model-catalog' | 'model-detail' | 'deploy-menu' | 'deployment-form' | 'deployments' | 'model-playground' | 'model-result' | 'agents' | 'agent-form' | 'agent-tool' | 'agent-playground' | 'agent-result' | 'azure-home' | 'search-overview' | 'search-import' | 'search-source' | 'search-index' | 'search-explorer' | 'search-results' | 'rag-app' | 'rag-result';
export type Step = { id: string; screen: Screen; target: string; instruction: string; kind: 'click' | 'fill'; value?: string; explanation: string };
export type Lab = { id: string; title: string; summary: string; duration: string; domain: string; startScreen: Screen; fixture: string; source: string[]; confidence: string; steps: Step[] };
const click = (id: string, screen: Screen, target: string, instruction: string, explanation: string): Step => ({ id, screen, target, instruction, kind: 'click', explanation });
const fill = (id: string, screen: Screen, target: string, value: string, instruction: string, explanation: string): Step => ({ id, screen, target, value, instruction, kind: 'fill', explanation });

export const labs: Lab[] = [
  {
    id: 'project-model', title: 'Create a Foundry project and deploy a model',
    summary: 'Create a project, find a model, deploy it, and test a prompt.', duration: '5 min', domain: 'Microsoft Foundry',
    startScreen: 'foundry-home', fixture: 'No existing project or deployment in this exercise.', confidence: 'High for project navigation; model form layout is illustrative.',
    source: ['https://learn.microsoft.com/en-us/azure/foundry/how-to/create-projects', 'https://learn.microsoft.com/en-us/azure/foundry/foundry-models/how-to/deploy-foundry-models'],
    steps: [
      click('project-switcher', 'foundry-home', 'project-switcher', 'Open the project selector.', 'The project selector shows which Foundry workspace you are using. Choosing the right project keeps its agents and files in the intended workspace.'),
      click('new-project', 'project-menu', 'create-project', 'Choose Create new project.', 'A project gives your team a place to organize AI work. In real Foundry, projects group items such as agents, evaluations, and files.'),
      fill('project-name', 'project-form', 'project-name', 'demo-foundry', 'Enter the supplied project name.', 'A recognizable project name helps you find the correct workspace later. It is especially useful when your organization has several projects.'),
      click('create-project', 'project-form', 'create-project-submit', 'Create the simulated project.', 'Creating the project establishes the workspace used in the following steps. This demo only creates a local fixture; it does not provision Azure resources.'),
      click('build', 'foundry-home', 'nav-build', 'Open Build.', 'Build is where you work with project assets such as models and agents. Knowing this entry point makes it faster to move from a project to its AI components.'),
      click('catalog', 'build-home', 'nav-model-catalog', 'Open Model catalog.', 'The model catalog is where you discover available models and compare their capabilities before choosing one for an application.'),
      click('model', 'model-catalog', 'model-gpt', 'Select gpt-5-mini.', 'Opening a model card lets you review what the model supports before deployment. In Azure, also check availability, limits, and pricing for your region.'),
      click('deploy', 'model-detail', 'deploy-model', 'Choose Deploy.', 'A deployment makes the chosen model available for inference. Applications can then address that deployment through a supported endpoint.'),
      click('custom-settings', 'deploy-menu', 'custom-settings', 'Choose Custom settings.', 'Custom settings let you review important choices instead of accepting defaults. This is where you control details such as the deployment name and type.'),
      fill('deployment-name', 'deployment-form', 'deployment-name', 'gpt-5-mini-demo', 'Name the deployment.', 'Applications and agents refer to a deployment by name. A clear name helps you distinguish it from other model deployments in the project.'),
      fill('deployment-type', 'deployment-form', 'deployment-type', 'Global Standard', 'Select Global Standard.', 'Deployment type affects where and how inference capacity is served. In a real deployment, check the type against data-residency, quota, and pricing requirements.'),
      click('deploy-submit', 'deployment-form', 'deploy-submit', 'Create the simulated deployment.', 'Submitting the configuration creates a model deployment that can be tested and used by other project components. Here it is a local simulation with no Azure charge.'),
      click('open-playground', 'deployments', 'open-playground', 'Open the playground.', 'The playground is a quick place to try a deployment before wiring it into an application. It helps catch configuration or response problems early.'),
      fill('prompt', 'model-playground', 'prompt-input', 'Summarize the benefits of guided Azure practice.', 'Enter the sample prompt.', 'A repeatable test prompt gives you a consistent way to inspect a model response. Comparing the same prompt across deployments can reveal practical differences.'),
      click('run', 'model-playground', 'run-prompt', 'Run the simulated prompt.', 'Running the prompt shows how the selected deployment responds to input. This demo returns a fixed local response and makes no model call.'),
      click('inspect-result', 'model-result', 'inspect-response', 'Inspect the simulated response.', 'Review the answer before relying on a model in an application. Check whether it follows the request and whether any claims need verification.'),
    ],
  },
  {
    id: 'prompt-agent', title: 'Create and test an AI agent',
    summary: 'Configure an agent, attach a tool, and inspect a local test turn.', duration: '4 min', domain: 'Foundry agents',
    startScreen: 'foundry-home', fixture: 'A demo project and model deployment are prepared locally for this exercise.', confidence: 'Medium for navigation; exact tool-picker pixels are unverified.',
    source: ['https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/prompt-agents', 'https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/web-search'],
    steps: [
      click('build', 'foundry-home', 'nav-build', 'Open Build.', 'The Build area is the starting point for creating project assets. This route keeps agent development in the selected Foundry project.'),
      click('agents', 'build-home', 'nav-agents', 'Open Agents.', 'The Agents page is where saved agent definitions are created and managed. It helps you find the agent you need to edit or test.'),
      click('create-agent', 'agents', 'create-agent', 'Choose Build an agent.', 'A prompt agent combines a model, instructions, and optional tools in a saved definition. Foundry manages that definition for you.'),
      fill('agent-name', 'agent-form', 'agent-name', 'Practice guide', 'Name the agent.', 'An agent needs a name so you can identify and manage it within your Foundry project. This becomes especially useful when working with multiple agents.'),
      fill('agent-instructions', 'agent-form', 'agent-instructions', 'Answer briefly and cite your source.', 'Add the supplied instructions.', 'Instructions shape the agent’s behavior, such as answer length and citation style. Clear instructions make test results easier to judge.'),
      fill('agent-model', 'agent-form', 'agent-model', 'gpt-5-mini-demo', 'Select the prepared model.', 'The selected model supplies the agent’s language capability. In a real project, this choice also affects supported features, limits, and cost.'),
      click('add-tool', 'agent-form', 'add-tool', 'Open Add tools.', 'Tools let an agent use capabilities beyond its model alone, such as retrieving outside information. Choose only tools the task actually needs.'),
      click('web-search', 'agent-tool', 'tool-web-search', 'Select Web search.', 'Web search can provide information beyond a model’s built-in knowledge. This demo uses fixed local evidence and sends no web request.'),
      click('save-agent', 'agent-form', 'save-agent', 'Save agent version 1.', 'Saving preserves the model, instructions, and tools as an agent version. Versioning helps teams track changes to agent behavior.'),
      fill('agent-prompt', 'agent-playground', 'chat-input', 'What does this practice demo teach?', 'Enter the sample question.', 'A focused test question checks whether the agent follows its instructions and uses its configured tool when appropriate.'),
      click('send-chat', 'agent-playground', 'send-chat', 'Send the simulated test turn.', 'A test turn exercises the agent’s saved configuration end to end. In this demo, the answer and tool result are generated locally.'),
      click('inspect-tool', 'agent-result', 'inspect-tool', 'Inspect the tool result and citation.', 'Inspecting tool output and citations helps you see where an answer came from. This matters when you need to verify claims or troubleshoot agent behavior.'),
    ],
  },
  {
    id: 'search-rag', title: 'Build a search index and grounded answer',
    summary: 'Import a fictional collection, search it, and inspect a cited answer.', duration: '6 min', domain: 'Azure AI Search',
    startScreen: 'azure-home', fixture: 'A fictional Search service and tiny document collection are prepared locally.', confidence: 'High for Import data and Search explorer sequence; exact wizard styling is illustrative.',
    source: ['https://learn.microsoft.com/en-us/azure/search/search-get-started-portal', 'https://learn.microsoft.com/en-us/azure/search/search-explorer'],
    steps: [
      click('search-services', 'azure-home', 'open-search-services', 'Open Search services.', 'Search services are the Azure resources that hold indexes and handle queries. Start here to find the service that owns your data.'),
      click('service', 'search-overview', 'select-search-service', 'Open the demo Search service.', 'Each Search service has its own indexes, data sources, and settings. Opening the correct service prevents changes to the wrong search workload.'),
      click('import', 'search-overview', 'import-data', 'Choose Import data.', 'The Import data wizard can create a data source, indexer, and searchable index from existing content. It is a fast way to practice the ingestion workflow.'),
      click('blob', 'search-import', 'source-blob', 'Select Azure Blob Storage.', 'A data source tells Search where the documents live. Blob Storage is a common source for files that need to be indexed.'),
      click('keyword', 'search-import', 'search-keyword', 'Choose Keyword search.', 'Keyword search matches words in indexed text. Choosing it here keeps this exercise focused on full-text retrieval rather than vector configuration.'),
      click('next-source', 'search-import', 'next-source', 'Continue to the data source.', 'The next stage connects the import workflow to a specific document collection. Search needs that connection before it can ingest content.'),
      fill('container', 'search-source', 'source-container', 'benefits-docs', 'Select the prepared container.', 'The container identifies which blob collection should be indexed. In real Azure, Search must also have permission to read it.'),
      click('source-next', 'search-source', 'source-next', 'Continue to the index.', 'After choosing the source, you define where its searchable fields will be stored. The index is what queries will target.'),
      fill('index-name', 'search-index', 'index-name', 'benefits-index', 'Name the index.', 'An index name gives applications and Search explorer a stable query target. A clear name helps distinguish document collections.'),
      click('index-create', 'search-index', 'index-create', 'Create the simulated index.', 'Creating an index establishes the searchable structure for the imported documents. This demo uses a local fixture and does not start Azure indexing.'),
      click('explorer', 'search-overview', 'open-explorer', 'Open Search explorer.', 'Search explorer lets you test queries directly against an index. This helps verify retrieval before connecting an application.'),
      fill('query', 'search-explorer', 'search-query', 'remote work', 'Search the fictional documents.', 'A representative query checks whether the indexed content matches what a user might ask. Here the records are fictional and local.'),
      click('search-run', 'search-explorer', 'search-run', 'Run the local query.', 'Running a query reveals the returned documents and their relevance to the search terms. Inspect results before using them as grounding.'),
      click('connect-app', 'search-results', 'connect-app', 'Connect these results to the demo app.', 'A retrieval-augmented app uses search results as context for an answer. This button opens a local demo app, not a real Azure integration control.'),
      fill('rag-question', 'rag-app', 'rag-question', 'What does the remote work policy allow?', 'Enter the sample question.', 'The user question drives retrieval and answer generation. A specific question makes it easier to check whether the cited document supports the answer.'),
      click('rag-ask', 'rag-app', 'rag-ask', 'Generate a grounded local response.', 'A grounded answer should use retrieved documents rather than unsupported guesses. This demo combines fixed local records with a deterministic response.'),
      click('rag-citation', 'rag-result', 'rag-citation', 'Inspect the cited source.', 'A citation lets you trace an answer back to the source document. Checking it helps catch answers that misread or overstate the evidence.'),
    ],
  },
];
export const labById = Object.fromEntries(labs.map(lab => [lab.id, lab])) as Record<string, Lab>;
export const totalSteps = labs.reduce((sum, lab) => sum + lab.steps.length, 0);
