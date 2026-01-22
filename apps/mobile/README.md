# innomate

Welcome to the innomate repository. This document outlines the coding rules and guidelines for contributing to this project. Please adhere to these rules to ensure consistency and maintainability across the codebase.

## Table of Contents

1. [General Guidelines](#general-guidelines)
2. [Code Style](#code-style)
3. [Commit Messages](#commit-messages)
4. [Branching and Merging](#branching-and-merging)
5. [Testing](#testing)
6. [Code Review](#code-review)
7. [Documentation](#documentation)

## General Guidelines

- Write clean, readable, and maintainable code.
- Follow the DRY (Don't Repeat Yourself) principle.
- Avoid unnecessary complexity.
- Always aim for high performance and efficiency.
- Ensure your code is secure and free from vulnerabilities.

## Code Style

### Naming Conventions

- Use meaningful and descriptive names for variables, functions, and classes.
- Use `camelCase` for variables and functions (e.g., `myVariable`, `myFunction`).
- Use `PascalCase` for class names (e.g., `MyClass`).
- Use `UPPER_CASE` for constants (e.g., `MAX_COUNT`).

### Indentation and Formatting

- Keep line length under 95 characters.
- Use a newline at the end of each file.
- Use blank lines to separate logical sections of the code.

### Commenting

- Use comments to explain the purpose of code blocks.
- Avoid redundant comments; the code should be self-explanatory.
- Use `//` for single-line comments and `/* ... */` for multi-line comments.
- Document functions and classes with docstrings.

### Example

/\*\*

- This is an example function that demonstrates good commenting practices.
-
- @param {number} param1 - The first parameter.
- @param {string} param2 - The second parameter.
- @returns {boolean} True if successful, False otherwise.
  _/
  function exampleFunction(param1, param2) {
  // Perform some operation
  const result = param1 _ param2.length;

        // Return the result
        return result > 10;

  }

### CONSOLE_MODE 0 - MESSAGE_TRANSFER_ARCHITECTURE EXAMPLE

1. 2024-06-07 14:27:30 INFO MESSAGE_TRANSFER 121 SEND Serial_No: SAC10987654321 Msg_Id: 30 or [12,13]
   Frame: [170,0,0,0,0,0] Trans_Id: 30 InterFace: 2 Auth: 0 forceInterface: 1
   Data: {periodic_temp: 20}

2. 2024-06-07 14:27:30 INFO MESSAGE_TRANSFER 121 RECV Serial_No: SAC10987654321 Msg_Id: 30 Trans_Id: 30 InterFace: 2 SetOrQuery: 1 Data: {periodic_temp: 20}

### CONSOLE_MODE 1 - APP_STATE EXAMPLE

1. 2024-06-07 14:27:30 INFO APP_STATE 131 USER_DETAILS Serial_No: SAC10987654321 CURR_USER_DATA: {} UPDATE_VALUE: {name: luffy_1}

2. 2024-06-07 14:27:30 INFO APP_STATE 131 DEVICE_DETAILS Serial_No: SAC10987654321 CURR_ASSO_DATA: {} UPDATE_VALUE: {periodic_temp: 20}

### CONSOLE MODULE MODE 2 - LOCAL_STORAGE EXAMPLE

1. 2024-06-07 14:27:30 INFO APP_STATE 161 PARAM_NAME: "userToken" UPDATE_VALUE: {periodic_temp: 20}

### CONSOLE MODULE MODE 3 - API EXAMPLE

1. 2024-06-07 14:27:30 INFO API 211 SEND API_ID: 2 Data: {username: "Sample"}
2. 2024-06-07 14:27:30 INFO API 211 RECV API_ID: 2 Data: {username: "Sample"}

### CONSOLE_MODE 4 - COUNTS EXAMPLE

### CONSOLE_MODE 5 - STATE_UPDATE EXAMPLE

1. 2024-06-07 14:27:30 INFO STATE_UPDATE 201 SEND Data: {username: "Sample"}

### CONSOLE_MODE 6 - GENERAL_INFO EXAMPLE

1. 2024-06-07 14:27:30 INFO GENERAL_INFO 131 Data: "Step 1"

### CONSOLE_MODE 7 - HARDWARE INFORMATION EXAMPLE

1. 2024-06-07 14:27:30 INFO HARDWARE_INFO HARDWARE_NAME: "BLE", Data:BLE connected
