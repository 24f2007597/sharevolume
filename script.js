// Wait for the DOM to be fully loaded before running the script
document.addEventListener('DOMContentLoaded', () => {

    // --- CONFIGURATION ---
    const DEFAULT_CIK = '0000866787'; // AutoZone's CIK
    const API_ENDPOINT_TEMPLATE = 'https://data.sec.gov/api/xbrl/companyconcept/CIK{CIK}/dei/EntityCommonStockSharesOutstanding.json';
    // Per SEC guidance: "Your user agent should be declared in the following format: Sample Company Name AdminContact@example.com"
    const SEC_USER_AGENT = 'ACME Corp Tech Project tech@example.com';

    // --- DOM ELEMENT REFERENCES ---
    const ui = {
        title: document.querySelector('title'),
        entityName: document.getElementById('share-entity-name'),
        maxValue: document.getElementById('share-max-value'),
        maxFy: document.getElementById('share-max-fy'),
        minValue: document.getElementById('share-min-value'),
        minFy: document.getElementById('share-min-fy'),
        loadingState: document.getElementById('loading-state'),
        errorState: document.getElementById('error-state'),
        dataDisplay: document.getElementById('data-display')
    };

    /**
     * Initializes the application by getting the CIK from the URL or using the default.
     */
    function init() {
        const urlParams = new URLSearchParams(window.location.search);
        const cikFromUrl = urlParams.get('CIK');
        
        // Use CIK from URL if it's a valid-looking 1-10 digit number, otherwise use default
        const targetCik = (cikFromUrl && /^\d{1,10}$/.test(cikFromUrl)) ? cikFromUrl : DEFAULT_CIK;
        
        fetchCompanyData(targetCik);
    }

    /**
     * Fetches, processes, and displays company share data from the SEC API.
     * @param {string} cik - The Company Identifier Key.
     */
    async function fetchCompanyData(cik) {
        showLoadingState();
        const paddedCik = cik.toString().padStart(10, '0');
        const url = API_ENDPOINT_TEMPLATE.replace('{CIK}', paddedCik);

        try {
            const response = await fetch(url, {
                headers: {
                    'User-Agent': SEC_USER_AGENT
                }
            });

            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}`);
            }

            const data = await response.json();
            const processedData = processData(data);
            
            if (processedData) {
                updateUI(processedData);
                showDataState();
            } else {
                throw new Error('No relevant data found for the specified period.');
            }

        } catch (error) {
            console.error('Failed to fetch or process company data:', error);
            showErrorState(error.message);
        }
    }

    /**
     * Processes the raw API data to find min/max shares outstanding after 2020.
     * @param {object} apiData - The JSON data from the SEC API.
     * @returns {object|null} An object with entityName, min, and max data, or null if no valid data is found.
     */
    function processData(apiData) {
        if (!apiData || !apiData.units || !apiData.units.shares) {
            return null;
        }

        const entityName = apiData.entityName || 'Unknown Company';
        
        // Filter for entries after FY 2020 that have a numeric 'val' and are from the annual 10-K report.
        const relevantShares = apiData.units.shares.filter(item => 
            item.fy > 2020 && 
            typeof item.val === 'number' &&
            item.form === '10-K' // Prioritize annual reports for consistency
        );

        if (relevantShares.length === 0) {
            return null;
        }

        // Use reduce to find both min and max in a single pass
        const result = relevantShares.reduce((acc, current) => {
            if (current.val > acc.max.val) {
                acc.max = { val: current.val, fy: String(current.fy) };
            }
            if (current.val < acc.min.val) {
                acc.min = { val: current.val, fy: String(current.fy) };
            }
            return acc;
        }, {
            max: { val: -Infinity, fy: '' },
            min: { val: Infinity, fy: '' }
        });

        return { entityName, ...result };
    }
    
    /**
     * Updates the DOM with the processed data.
     * @param {object} data - The processed data object.
     */
    function updateUI(data) {
        const companyDisplayName = toTitleCase(data.entityName);
        ui.title.textContent = `${companyDisplayName} - Share Data`;
        ui.entityName.textContent = companyDisplayName;
        
        // Format numbers with commas for better readability
        ui.maxValue.textContent = data.max.val.toLocaleString();
        ui.maxFy.textContent = data.max.fy;
        ui.minValue.textContent = data.min.val.toLocaleString();
        ui.minFy.textContent = data.min.fy;
    }

    // --- UI STATE HELPERS ---

    function showLoadingState() {
        ui.loadingState.classList.remove('hidden');
        ui.dataDisplay.classList.add('hidden');
        ui.errorState.classList.add('hidden');
    }

    function showDataState() {
        ui.loadingState.classList.add('hidden');
        ui.dataDisplay.classList.remove('hidden');
        ui.errorState.classList.add('hidden');
    }

    function showErrorState(message) {
        ui.loadingState.classList.add('hidden');
        ui.dataDisplay.classList.add('hidden');
        ui.errorState.classList.remove('hidden');
        ui.entityName.textContent = 'Error';
        ui.errorState.querySelector('.error-message').textContent = `Could not load data. ${message || ''}`;
    }

    // --- UTILITY FUNCTIONS ---

    /**
     * Converts a string to Title Case. E.g., "AUTOZONE INC" -> "Autozone Inc".
     * @param {string} str The string to convert.
     * @returns {string} The Title Cased string.
     */
    function toTitleCase(str) {
        if (!str) return '';
        return str.toLowerCase().replace(/\b(\w)/g, s => s.toUpperCase());
    }

    // --- INITIALIZATION ---
    init();

});