# Regression Animation Tool

This is a teaching tool designed to visualize Linear and Quadratic Regression using Gradient Descent.
It is built with React, TypeScript, Vite, and Recharts.

## Features

- **Linear Regression**: Visualizes fitting a line ' = wx + b$'.
- **Quadratic Regression**: Visualizes fitting a quadratic curve ' = ax^2 + bx + c$'.
- **Interactive Controls**: Play, Pause, Step-by-step execution.
- **Dynamic Data**: Regenerate random datasets to test the model.
- **Real-time Stats**: View loss (MSE) and model parameters as they update.

## Getting Started

1.  **Install Dependencies**:
    \\\ash
    npm install
    \\\`n
2.  **Start Development Server**:
    \\\ash
    npm run dev
    \\\`n
3.  **Build for Production**:
    \\\ash
    npm run build
    \\\`n
## Usage

- **Select Model**: Toggle between Linear and Quadratic regression.
- **Regenerate Data**: Click 'Regenerate Data' to create a new random dataset.
- **Play/Pause**: Start or stop the training animation.
- **Step**: Advance the training by one iteration.
- **Learning Rate**: Adjust the slider to change how fast the model learns (be careful with large values!).

## Implementation Details

- The gradient descent logic is implemented in \src/utils/regression.ts\.
- The visualization uses \echarts\ in \src/components/RegressionVis.tsx\.
- The main application logic is in \src/App.tsx\.
