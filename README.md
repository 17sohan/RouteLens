RouteLens – Route Utilization Dashboard

Project Overview

RouteLens is a web-based Route Utilization Dashboard developed to simplify route-wise and date-wise utilization analysis using Excel data.

The application allows users to search for a specific route, select a date, view utilization metrics, analyze utilization trends through graphical visualizations, and access route-related information.

The main objective is to reduce manual Excel analysis and make operational data easier to understand.


Objectives
•	Simplify route-wise utilization analysis.

•	Provide date-wise utilization information.

•	Reduce manual data searching in Excel.

•	Display important metrics through an interactive dashboard.

•	Support faster and more informed operational decisions.


Technologies & Software Used
Technology	Purpose

Python	Backend programming

Flask	Web application framework

Pandas	Excel data processing and analysis

OpenPyXL	Reading Excel files

HTML5	Webpage structure

CSS3	Dashboard styling and layout

JavaScript	Dynamic functionality and API integration

Excel	Source dataset

Visual Studio Code	Development environment

Git & GitHub	Version control and code management


Methodology & Methods Used
1. Data Collection
Route utilization data is collected from an Excel dataset.
2. Data Extraction
Python and Pandas are used to read and extract the required information from the Excel file.
3. Data Preprocessing
The extracted data is processed and organized to make route-wise and date-wise analysis easier.
4. Data Filtering
Users can search for a specific route name and select a date to retrieve relevant information.
5. Utilization Analysis
The application displays selected-date utilization, formula utilization, bid information, and lost bid information based on the available dataset.
6. Data Visualization
Graphs and dashboard cards present utilization information in a clear and understandable format.
7. Backend and API Integration
Flask handles backend operations and provides data to the frontend through API endpoints.

Key Features
•	Route Name-based search.
•	Date-based filtering.
•	Route utilization metrics.
•	Utilization trend visualization.
•	Route profile information.
•	Excel dataset download.
•	Interactive dashboard interface.


GUI Design Approach
The dashboard is designed with a clean and professional interface to improve usability and readability.

Design considerations include:

•	Simple and organized navigation.

•	Clear KPI cards for important metrics.

•	Easy-to-use route and date search filters.

•	Graphical representation of utilization trends.

•	Consistent colors, typography, and spacing.

•	User-friendly dashboard layout.


Project Structure
RouteLens/
│
├── app.py
├── index.html
├── styles.css
├── app.js
├── requirements.txt
│
└── dataset/
    └── route_data.xlsx

Installation & Setup
Step 1: Clone the Repository

git clone https://github.com/17sohan/RouteLens.git

Step 2: Open the Project Folder

cd RouteLens

Step 3: Install Dependencies

pip install -r requirements.txt

Step 4: Run the Application

python app.py

Step 5: Open in Browser
Open the following URL:
http://127.0.0.1:5000/


Business Benefits
•	Reduces manual effort in Excel-based analysis.

•	Makes route utilization information easier to access.

•	Improves visibility of date-wise utilization trends.

•	Helps users understand operational performance.

•	Provides a centralized dashboard for route-related information.


