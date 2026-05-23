# Create Instructions Prompt

This prompt is used to generate reusable `.prompt.md` files for common tasks in this workspace.

## Goal
Create a clear, workspace-specific prompt file that helps the user and agent collaborate on generating new prompt instructions.

## Instructions
- Read the conversation history and workspace context.
- Identify the user’s task, the expected result, and any implicit inputs.
- If the task is unclear, ask a concise clarifying question.
- Produce a `.prompt.md` file with:
  - a short description of the task
  - required inputs and formats
  - expected output structure
  - examples of how to invoke the prompt

## Output Format
Return only the final prompt content in markdown, with sections for Description, Inputs, Output, and Examples.

## Example Invocation
- "Create a prompt to generate React UI components from design requirements"
- "Create a prompt to refactor backend routes for data validation"

## Example Output Structure
- Description: What this prompt does
- Inputs: What the user must provide
- Output: What the agent should produce
- Examples: One or more sample requests
