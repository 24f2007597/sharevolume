# SEC Company Share Data Viewer

This is a simple, single-page web application that fetches and displays data about a company's common stock shares outstanding from the U.S. Securities and Exchange Commission (SEC) EDGAR API.

## Features

- **Default View**: By default, it displays data for AutoZone (CIK: 0000866787).
- **Dynamic CIK Support**: You can view data for any other company by providing their 10-digit CIK as a URL query parameter. For example, to see data for Apple Inc., use the URL: `index.html?CIK=0000320193`.
- **Data Displayed**: The application shows the highest and lowest number of shares outstanding reported in the company's annual 10-K filings for fiscal years after 2020.
- **Client-Side Application**: The entire application runs in your web browser. It is built with vanilla HTML, CSS, and JavaScript, with no backend server required.

## How It Works

The application fetches data from the SEC's `companyconcept` API endpoint. It then processes this data to find the maximum and minimum share values for the specified period and dynamically updates the page content.

## Files

- `index.html`: The main structure of the web page.
- `style.css`: Contains all the styling for the application.
- `script.js`: The core JavaScript logic for fetching, processing, and displaying the data.
- `data.json`: A static data file containing pre-calculated results for the default company, AutoZone.