

document.addEventListener("DOMContentLoaded", () => {

    const routeInput = document.getElementById("routeNameInput");
    const dateInput = document.getElementById("dateInput");
    const searchButton = document.getElementById("searchButton");
    const message = document.getElementById("lookupMessage");
    const resultSection = document.getElementById("resultSection");

    // Hide result section when page opens
    resultSection.style.display = "none";

    // Format numbers
    function formatNumber(value) {
        if (value === null || value === undefined) return "--";

        return Number(value).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    }

    // Load Excel data only after button click
    async function loadRouteData() {

        const routeName = routeInput.value.trim();
        const selectedDate = dateInput.value;

        // Hide previous result before new search
        resultSection.style.display = "none";

        if (!routeName || !selectedDate) {
            message.textContent = "Enter route name and date.";
            return;
        }

        searchButton.disabled = true;
        searchButton.textContent = "Loading...";

        try {

            const params = new URLSearchParams({
                route_name: routeName,
                date: selectedDate
            });

            const response = await fetch(
                `/api/route?${params.toString()}`
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Unable to load data.");
            }

            // 1. SELECTED UTILIZATION CARD
            document.getElementById("selectedUtilization").innerHTML =
                `${formatNumber(result.selected_utilization)}`;

            document.getElementById("selectedDateLabel").textContent =
                "For " + new Date(selectedDate + "T00:00:00")
                .toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                });

            // 2. FORMULA UTILIZATION CARD
            document.getElementById("formulaUtilization").innerHTML =
                `${formatNumber(result.formula_utilization)}`;

            // 3. BID VOLUME CARD
            document.getElementById("bidVolume").innerHTML =
                `${formatNumber(result.bid_volume)}<small class="unit"></small>`;

            document.getElementById("lostBidsLabel").textContent =
                `${formatNumber(result.lost_bids)} lost bids recorded`;

            // 4. ROLLING 7-DAY GRAPH
            const dailyData = result.daily_utilization || [];

            const barsContainer =
                document.getElementById("utilizationBars");

            barsContainer.innerHTML = "";

            // Sort dates from oldest to newest
            const sortedData = [...dailyData].sort(
                (a, b) => new Date(a.date) - new Date(b.date)
            );

            // Find selected date
            const selectedIndex = sortedData.findIndex(
                item => item.date === selectedDate
            );

            // Selected date + previous 6 dates
            const sevenDays = selectedIndex >= 0
                ? sortedData.slice(
                    Math.max(0, selectedIndex - 6),
                    selectedIndex + 1
                )
                : [];

            if (sevenDays.length === 0) {
                throw new Error("Selected date not found in graph data.");
            }

            sevenDays.forEach(item => {

                const value = Number(item.utilization);

                const column = document.createElement("div");
                column.className = "bar-column";

                const bar = document.createElement("div");
                bar.className = "bar";

                // Highlight selected date
                if (item.date === selectedDate) {
                    bar.classList.add("active-bar");

                    const valueLabel = document.createElement("small");

                    valueLabel.textContent =
                        Number.isFinite(value)
                            ? value.toFixed(2) 
                            : "--";

                    bar.appendChild(valueLabel);
                }

                // Chart scale
                const safeValue = Number.isFinite(value) ? value : 0;

                bar.style.height =
                    `${Math.max(0, Math.min(safeValue / 20 * 100, 100))}%`;

                const dateLabel = document.createElement("span");

                dateLabel.textContent =
                    new Date(item.date + "T00:00:00")
                    .toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short"
                    });

                column.appendChild(bar);
                column.appendChild(dateLabel);

                barsContainer.appendChild(column);

            });

            // Calculate average of displayed 7 dates
            const validValues = sevenDays
                .map(item => Number(item.utilization))
                .filter(value => Number.isFinite(value));

            const average = validValues.length
                ? validValues.reduce((a, b) => a + b, 0) / validValues.length
                : 0;

            document.getElementById("averageUtilization").textContent =
                validValues.length ? average.toFixed(2) + "%" : "--";

            // 5. ROUTE PROFILE
            const profile = result.route_profile;

            document.getElementById("profileRouteName").textContent =
                result.route_name;

            document.getElementById("profileCircle").textContent =
                profile.circle;

            document.getElementById("profileRouteType").textContent =
                `${profile.operator} ${profile.route_type}`;

            document.getElementById("profileDirection").textContent =
                profile.direction;

            document.getElementById("profileVendor").textContent =
                profile.vendor;

            document.getElementById("profileOPC").textContent =
                formatNumber(profile.opc);

            document.getElementById("profileDPC").textContent =
                formatNumber(profile.dpc);

            // Show result only after successful data loading
            resultSection.style.display = "block";

            message.textContent = "Excel data loaded successfully.";

        } catch (error) {

            resultSection.style.display = "none";

            message.textContent = "Error: " + error.message;
            console.error(error);

        } finally {

            searchButton.disabled = false;
            searchButton.innerHTML =
                'Show utilization <span>→</span>';

        }
    }

    // Load result only on button click
    searchButton.addEventListener("click", loadRouteData);

});
