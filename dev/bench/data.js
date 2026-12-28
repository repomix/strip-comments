window.BENCHMARK_DATA = {
  "lastUpdate": 1798459363937,
  "repoUrl": "https://github.com/repomix/strip-comments",
  "entries": {
    "Strip Comments Performance": [
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ce9d5859d00b9e07069b004ba0c7a9f7e6747bad",
          "message": "ci: benchmark pull requests and main (#72)\n\nCompare each pull request with main in one comment, and record main relative\nto 2.9.0 on gh-pages.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-28T20:59:54+09:00",
          "tree_id": "6f4e29cbe1e795564c6dad1a6839661c6124e9d1",
          "url": "https://github.com/repomix/strip-comments/commit/ce9d5859d00b9e07069b004ba0c7a9f7e6747bad"
        },
        "date": 1798459363690,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 97.4,
            "unit": "% of 2.9.0",
            "extra": "17.15 ms with 2.9.0, 16.70 ms now\nMean of the middle 80% of 400 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "56.74 ms with 2.9.0, 55.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "65.26 ms with 2.9.0, 65.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "66.16 ms with 2.9.0, 66.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 96.8,
            "unit": "% of 2.9.0",
            "extra": "27.17 ms with 2.9.0, 26.31 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "49.91 ms with 2.9.0, 49.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "30.62 ms with 2.9.0, 30.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 100.9,
            "unit": "% of 2.9.0",
            "extra": "41.87 ms with 2.9.0, 42.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 96.8,
            "unit": "% of 2.9.0",
            "extra": "25.00 ms with 2.9.0, 24.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "27.85 ms with 2.9.0, 27.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "27.67 ms with 2.9.0, 27.88 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 93.6,
            "unit": "% of 2.9.0",
            "extra": "23.24 ms with 2.9.0, 21.75 ms now\nMean of the middle 80% of 400 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97,
            "unit": "% of 2.9.0",
            "extra": "77.70 ms with 2.9.0, 75.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 99.6,
            "unit": "% of 2.9.0",
            "extra": "90.62 ms with 2.9.0, 90.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 97.7,
            "unit": "% of 2.9.0",
            "extra": "92.54 ms with 2.9.0, 90.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "34.03 ms with 2.9.0, 33.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 98.1,
            "unit": "% of 2.9.0",
            "extra": "63.26 ms with 2.9.0, 62.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 97,
            "unit": "% of 2.9.0",
            "extra": "39.30 ms with 2.9.0, 38.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 104.1,
            "unit": "% of 2.9.0",
            "extra": "55.88 ms with 2.9.0, 58.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 95.5,
            "unit": "% of 2.9.0",
            "extra": "33.35 ms with 2.9.0, 31.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 93.3,
            "unit": "% of 2.9.0",
            "extra": "36.59 ms with 2.9.0, 34.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 100.9,
            "unit": "% of 2.9.0",
            "extra": "34.83 ms with 2.9.0, 35.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      }
    ]
  }
}