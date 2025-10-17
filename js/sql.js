// Client-side SQL query handler - Class-based implementation
// Attribution: Code structure developed with educational resources

import { API_BASE, PREDEFINED_PATIENTS, MESSAGES } from "./config.js";

class PatientDatabase {
  constructor() {
    this.resultDiv = null;
    this.queryInput = null;
    this.insertButton = null;
    this.submitButton = null;
  }

  // Initialize the application
  init() {
    this.resultDiv = document.getElementById("result");
    this.queryInput = document.getElementById("sqlQuery");
    this.insertButton = document.getElementById("insertButton");
    this.submitButton = document.getElementById("submitQuery");

    this.attachEventListeners();
  }

  // Attach event listeners to buttons
  attachEventListeners() {
    if (this.insertButton) {
      this.insertButton.addEventListener('click', () => this.insertPredefinedPatients());
    }

    if (this.submitButton) {
      this.submitButton.addEventListener('click', () => this.executeCustomQuery());
    }
  }

  // Utility method to display results
  displayResult(message, data = null, isError = false) {
    if (!this.resultDiv) return;

    if (isError) {
      this.resultDiv.className = "alert alert-danger mt-3";
      this.resultDiv.innerHTML = `<strong>Error:</strong> ${message}`;
    } else {
      this.resultDiv.className = "alert alert-success mt-3";
      this.resultDiv.innerHTML = `<strong>Success:</strong> ${message}`;

      if (data && Array.isArray(data) && data.length > 0) {
        this.resultDiv.innerHTML += this.generateTable(data);
      }
    }

    this.resultDiv.style.display = "block";
  }

  // Generate HTML table from data
  generateTable(data) {
    let tableHTML = '<table class="table table-striped table-bordered mt-3"><thead><tr>';

    // Create table headers
    const keys = Object.keys(data[0]);
    keys.forEach(key => {
      tableHTML += `<th>${key}</th>`;
    });
    tableHTML += '</tr></thead><tbody>';

    // Create table rows
    data.forEach(row => {
      tableHTML += '<tr>';
      keys.forEach(key => {
        let value = row[key];
        // Format date fields to show only date part
        if (key === 'dateOfBirth' && value) {
          value = value.split('T')[0];
        }
        tableHTML += `<td>${value}</td>`;
      });
      tableHTML += '</tr>';
    });

    tableHTML += '</tbody></table>';
    return tableHTML;
  }

  // Method to insert predefined patients
  async insertPredefinedPatients() {
    try {
      console.log('Starting insert...', API_BASE);
      
      // Insert patients one by one to see progress
      let successCount = 0;
      let errors = [];
      
      for (const patient of PREDEFINED_PATIENTS) {
        console.log('Inserting:', patient);
        
        try {
          const response = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              name: patient.name, 
              dateOfBirth: patient.dateOfBirth 
            })
          });
          
          console.log('Response status:', response.status);
          console.log('Response ok:', response.ok);
          
          const data = await response.json();
          console.log('Response data:', data);
          
          if (data.message && data.message.includes("added")) {
            successCount++;
          }
        } catch (err) {
          console.error('Failed to insert:', patient.name, 'Error:', err.message);
          errors.push(`${patient.name}: ${err.message}`);
        }
      }
      
      if (successCount === PREDEFINED_PATIENTS.length) {
        this.displayResult(`${MESSAGES.insertSuccess} (${successCount} patients added)`);
      } else if (successCount > 0) {
        this.displayResult(`Partially successful: ${successCount} of ${PREDEFINED_PATIENTS.length} patients added`, null, false);
      } else {
        const errorMsg = errors.length > 0 ? errors.join('; ') : "Unknown error - check browser console";
        this.displayResult(`All inserts failed: ${errorMsg}`, null, true);
      }
    } catch (error) {
      console.error("Insert Error:", error);
      this.displayResult(MESSAGES.error + ": " + error.message, null, true);
    }
  }

  // Determine if query is SELECT or INSERT
  getQueryType(query) {
    const trimmedQuery = query.trim().toUpperCase();

    if (trimmedQuery.startsWith('SELECT')) {
      return 'SELECT';
    } else if (trimmedQuery.startsWith('INSERT')) {
      return 'INSERT';
    }
    return 'INVALID';
  }

  // Method to execute custom SQL query
  async executeCustomQuery() {
    const query = this.queryInput.value.trim();

    if (!query) {
      this.displayResult(MESSAGES.emptyQuery, null, true);
      return;
    }

    const queryType = this.getQueryType(query);
    if (queryType === 'INVALID') {
      this.displayResult(MESSAGES.invalidQueryType, null, true);
      return;
    }

    try {
      if (queryType === 'SELECT') {
        // GET request with query parameter
        const encodedQuery = encodeURIComponent(query);
        const response = await fetch(`${API_BASE}?query=${encodedQuery}`, {
          method: 'GET'
        });
        const result = await response.json();
        
        if (result.error) {
          this.displayResult(result.error, null, true);
        } else {
          this.displayResult(MESSAGES.querySuccess, result);
        }
      } else {
        // POST request for INSERT (extract values from query)
        const match = query.match(/VALUES\s*\(\s*'([^']+)'\s*,\s*'([^']+)'\s*\)/i);
        
        if (!match) {
          this.displayResult("Invalid INSERT format. Use: INSERT INTO patient (name, dateOfBirth) VALUES ('Name', 'YYYY-MM-DD')", null, true);
          return;
        }

        const response = await fetch(API_BASE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            name: match[1], 
            dateOfBirth: match[2] 
          })
        });
        const result = await response.json();
        
        if (result.error) {
          this.displayResult(result.error, null, true);
        } else {
          this.displayResult(result.message || MESSAGES.querySuccess);
        }
      }
    } catch (error) {
      console.error("Query Error:", error);
      this.displayResult(MESSAGES.error + ": " + error.message, null, true);
    }
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const app = new PatientDatabase();
  app.init();
});