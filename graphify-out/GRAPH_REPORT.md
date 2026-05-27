# Graph Report - .  (2026-05-27)

## Corpus Check
- Corpus is ~7,069 words - fits in a single context window. You may not need a graph.

## Summary
- 114 nodes · 152 edges · 10 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]

## God Nodes (most connected - your core abstractions)
1. `run_all_models()` - 11 edges
2. `query_llm()` - 9 edges
3. `parse_json()` - 8 edges
4. `generate_chat_response()` - 7 edges
5. `generate_section_1_insights()` - 6 edges
6. `generate_section_2_insights()` - 6 edges
7. `generate_section_3_insights()` - 6 edges
8. `run_all_llm_insights()` - 6 edges
9. `run_ols_regression()` - 6 edges
10. `DataFrame` - 6 edges

## Surprising Connections (you probably didn't know these)
- `chat()` --calls--> `generate_chat_response()`  [INFERRED]
  backend/main.py → backend/llm.py
- `run_pipeline()` --calls--> `run_all_models()`  [INFERRED]
  backend/pipeline.py → backend/models.py
- `run_pipeline()` --calls--> `clean_data()`  [INFERRED]
  backend/pipeline.py → backend/cleaner.py
- `run_pipeline()` --calls--> `generate_features()`  [INFERRED]
  backend/pipeline.py → backend/features.py

## Communities (10 total, 0 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.16
Nodes (11): AIInsightPanel(), ClusterDistributionDonut(), COLORS, SalaryPerformanceScatter(), SkillRadarChart(), ChatWidget(), KPICards(), fetchData() (+3 more)

### Community 1 - "Community 1"
Cohesion: 0.22
Nodes (18): generate_chat_response(), generate_section_1_insights(), generate_section_2_insights(), generate_section_3_insights(), generate_section_4_7_insights(), parse_json(), DataFrame, str (+10 more)

### Community 2 - "Community 2"
Cohesion: 0.11
Nodes (17): dependencies, axios, lucide-react, plotly.js, react, react-dom, react-plotly.js, recharts (+9 more)

### Community 3 - "Community 3"
Cohesion: 0.21
Nodes (16): Any, DataFrame, str, Computes regression to find the contribution of each skill to Performance_Rating, Run all ML tasks and return the modified DataFrame and insights., Clusters employees on soft skills (Leadership, Teamwork, Adaptability, Creativit, Trains XGBoost on Employee_Resignation_Status and extracts feature importances., Uses Isolation Forest to find inconsistencies (e.g. high skills but low outcome) (+8 more)

### Community 4 - "Community 4"
Cohesion: 0.17
Nodes (9): clean_data(), DataFrame, Cleans and normalizes the employee dataset., generate_features(), DataFrame, Derives new columns for the employee dataset., str, Runs the end-to-end data processing and ML modeling pipeline. (+1 more)

### Community 5 - "Community 5"
Cohesion: 0.20
Nodes (10): chat(), ChatRequest, get_data(), get_insights(), get_kpis(), Returns the processed employee data (limited to 1000 rows for performance)., Returns high-level KPIs for the dashboard., Returns the pre-generated LLM narratives and ML insights. (+2 more)

### Community 6 - "Community 6"
Cohesion: 0.20
Nodes (10): devDependencies, eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals, @types/react, @types/react-dom (+2 more)

### Community 7 - "Community 7"
Cohesion: 0.40
Nodes (4): generate_profile(), DataFrame, str, Generates an automated HTML report for the dataset.

## Knowledge Gaps
- **32 isolated node(s):** `DataFrame`, `DataFrame`, `bool`, `Any`, `str` (+27 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `run_all_models()` connect `Community 3` to `Community 4`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Why does `run_pipeline()` connect `Community 4` to `Community 3`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Why does `generate_chat_response()` connect `Community 1` to `Community 5`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **What connects `DataFrame`, `Cleans and normalizes the employee dataset.`, `DataFrame` to the rest of the system?**
  _53 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._