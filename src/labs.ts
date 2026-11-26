export type Screen = 'foundry-home' | 'project-menu' | 'project-form' | 'build-home' | 'model-catalog' | 'model-detail' | 'deploy-menu' | 'deployment-form' | 'deployments' | 'model-playground' | 'model-result' | 'agents' | 'agent-form' | 'agent-tool' | 'agent-playground' | 'agent-result' | 'azure-home' | 'search-overview' | 'search-import' | 'search-source' | 'search-index' | 'search-explorer' | 'search-results' | 'rag-app' | 'rag-result';
export type Step = { id: string; screen: Screen; target: string; instruction: string; kind: 'click' | 'fill'; value?: string; explanation?: string };
export type Lab = { id: string; title: string; summary: string; duration: string; domain: string; startScreen: Screen; fixture: string; source: string[]; confidence: string; steps: Step[] };
const click = (id: string, screen: Screen, target: string, instruction: string, explanation?: string): Step => ({ id, screen, target, instruction, kind: 'click', explanation });
const fill = (id: string, screen: Screen, target: string, value: string, instruction: string): Step => ({ id, screen, target, value, instruction, kind: 'fill' });

export const labs: Lab[] = [
  {
    id: 'project-model', title: 'Create a Foundry project and deploy a model',
    summary: 'Create a project, find a model, deploy it, and test a prompt.', duration: '5 min', domain: 'Microsoft Foundry',
    startScreen: 'foundry-home', fixture: 'No existing project or deployment in this exercise.', confidence: 'High for project navigation; model form layout is illustrative.',
    source: ['https://learn.microsoft.com/en-us/azure/foundry/how-to/create-projects', 'https://learn.microsoft.com/en-us/azure/foundry/foundry-models/how-to/deploy-foundry-models'],
    steps: [
      click('project-switcher', 'foundry-home', 'project-switcher', 'Open the project selector.'),
      click('new-project', 'project-menu', 'create-project', 'Choose Create new project.'),
      fill('project-name', 'project-form', 'project-name', 'demo-foundry', 'Enter the supplied project name.'),
      click('create-project', 'project-form', 'create-project-submit', 'Create the simulated project.'),
      click('build', 'foundry-home', 'nav-build', 'Open Build.'),
      click('catalog', 'build-home', 'nav-model-catalog', 'Open Model catalog.'),
      click('model', 'model-catalog', 'model-gpt', 'Select gpt-5-mini.'),
      click('deploy', 'model-detail', 'deploy-model', 'Choose Deploy.'),
      click('custom-settings', 'deploy-menu', 'custom-settings', 'Choose Custom settings.'),
      fill('deployment-name', 'deployment-form', 'deployment-name', 'gpt-5-mini-demo', 'Name the deployment.'),
      fill('deployment-type', 'deployment-form', 'deployment-type', 'Global Standard', 'Select Global Standard.'),
      click('deploy-submit', 'deployment-form', 'deploy-submit', 'Create the simulated deployment.'),
      click('open-playground', 'deployments', 'open-playground', 'Open the playground.'),
      fill('prompt', 'model-playground', 'prompt-input', 'Summarize the benefits of guided Azure practice.', 'Enter the sample prompt.'),
      click('run', 'model-playground', 'run-prompt', 'Run the simulated prompt.'),
      click('inspect-result', 'model-result', 'inspect-response', 'Inspect the simulated response.'),
    ],
  },
  {
    id: 'prompt-agent', title: 'Create and test an AI agent',
    summary: 'Configure an agent, attach a tool, and inspect a local test turn.', duration: '4 min', domain: 'Foundry agents',
    startScreen: 'foundry-home', fixture: 'A demo project and model deployment are prepared locally for this exercise.', confidence: 'Medium for navigation; exact tool-picker pixels are unverified.',
    source: ['https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/prompt-agents', 'https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/web-search'],
    steps: [
      click('build', 'foundry-home', 'nav-build', 'Open Build.'),
      click('agents', 'build-home', 'nav-agents', 'Open Agents.'),
      click('create-agent', 'agents', 'create-agent', 'Choose Build an agent.'),
      fill('agent-name', 'agent-form', 'agent-name', 'Practice guide', 'Name the agent.'),
      fill('agent-instructions', 'agent-form', 'agent-instructions', 'Answer briefly and cite your source.', 'Add the supplied instructions.'),
      fill('agent-model', 'agent-form', 'agent-model', 'gpt-5-mini-demo', 'Select the prepared model.'),
      click('add-tool', 'agent-form', 'add-tool', 'Open Add tools.'),
      click('web-search', 'agent-tool', 'tool-web-search', 'Select Web search.', 'In this demo, the tool returns fixed local evidence; no web request runs.'),
      click('save-agent', 'agent-form', 'save-agent', 'Save agent version 1.'),
      fill('agent-prompt', 'agent-playground', 'chat-input', 'What does this practice demo teach?', 'Enter the sample question.'),
      click('send-chat', 'agent-playground', 'send-chat', 'Send the simulated test turn.'),
      click('inspect-tool', 'agent-result', 'inspect-tool', 'Inspect the tool result and citation.'),
    ],
  },
  {
    id: 'search-rag', title: 'Build a search index and grounded answer',
    summary: 'Import a fictional collection, search it, and inspect a cited answer.', duration: '6 min', domain: 'Azure AI Search',
    startScreen: 'azure-home', fixture: 'A fictional Search service and tiny document collection are prepared locally.', confidence: 'High for Import data and Search explorer sequence; exact wizard styling is illustrative.',
    source: ['https://learn.microsoft.com/en-us/azure/search/search-get-started-portal', 'https://learn.microsoft.com/en-us/azure/search/search-explorer'],
    steps: [
      click('search-services', 'azure-home', 'open-search-services', 'Open Search services.'),
      click('service', 'search-overview', 'select-search-service', 'Open the demo Search service.'),
      click('import', 'search-overview', 'import-data', 'Choose Import data.'),
      click('blob', 'search-import', 'source-blob', 'Select Azure Blob Storage.'),
      click('keyword', 'search-import', 'search-keyword', 'Choose Keyword search.'),
      click('next-source', 'search-import', 'next-source', 'Continue to the data source.'),
      fill('container', 'search-source', 'source-container', 'benefits-docs', 'Select the prepared container.'),
      click('source-next', 'search-source', 'source-next', 'Continue to the index.'),
      fill('index-name', 'search-index', 'index-name', 'benefits-index', 'Name the index.'),
      click('index-create', 'search-index', 'index-create', 'Create the simulated index.'),
      click('explorer', 'search-overview', 'open-explorer', 'Open Search explorer.'),
      fill('query', 'search-explorer', 'search-query', 'remote work', 'Search the fictional documents.'),
      click('search-run', 'search-explorer', 'search-run', 'Run the local query.'),
      click('connect-app', 'search-results', 'connect-app', 'Connect these results to the demo app.'),
      fill('rag-question', 'rag-app', 'rag-question', 'What does the remote work policy allow?', 'Enter the sample question.'),
      click('rag-ask', 'rag-app', 'rag-ask', 'Generate a grounded local response.'),
      click('rag-citation', 'rag-result', 'rag-citation', 'Inspect the cited source.'),
    ],
  },
];
export const labById = Object.fromEntries(labs.map(lab => [lab.id, lab])) as Record<string, Lab>;
export const totalSteps = labs.reduce((sum, lab) => sum + lab.steps.length, 0);
