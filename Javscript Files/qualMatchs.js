async function populateQualMatches(year, eventCode) {
  const tableBody = document.querySelector("#qual-matches-table tbody");

  const qualMatches = await fetchQualMatches(year, eventCode);

  tableBody.innerHTML = "";

  const matchData = [];

  let correctGuess = 0;
  let completedCount = 0;

  for (let i = 0; i < qualMatches.length; i++) {
    const match = qualMatches[i];

    const redScore = match.pointBreakdown?.redData?.redScore ?? "";

    const blueScore = match.pointBreakdown?.blueData?.blueScore ?? "";

    const actualWinner = match.actualWinner ?? null;

    const isCompleted = actualWinner !== null;

    const guessedRight = isCompleted && match.predictedWinner === actualWinner;

    if (isCompleted) {
      completedCount++;

      if (guessedRight) {
        correctGuess++;
      }
    }

    matchData.push({
      matchName: match.matchName || `Qual ${i + 1}`,
      redTeams: match.redTeams || [],
      blueTeams: match.blueTeams || [],
      redScore,
      blueScore,
      redPredScore:
        match.predictedScores?.redEPA == null
          ? ""
          : Math.round(match.predictedScores.redEPA),

      bluePredScore:
        match.predictedScores?.blueEPA == null
          ? ""
          : Math.round(match.predictedScores.blueEPA),
      predictedWinner: match.predictedWinner || "Pending",
      winProbability:
        match.winProbability == null
          ? ""
          : `${Math.round(match.winProbability * 100)}%`,
      actualWinner,
      guessedRight,
      isCompleted,
    });
  }

  // Update the accuracy display instead of adding another one.
  let accuracyDiv = document.getElementById("qual-match-accuracy");

  if (!accuracyDiv) {
    accuracyDiv = document.createElement("div");
    accuracyDiv.id = "qual-match-accuracy";

    const container = document.getElementById("qual-matches");
    container.insertBefore(accuracyDiv, container.children[2] || null);
  }

  const accuracy =
    completedCount > 0
      ? Math.round((correctGuess / completedCount) * 1000) / 10
      : 0;

  accuracyDiv.innerHTML =
    `<strong>Accuracy: ${accuracy}% ` +
    `(${correctGuess}/${completedCount})</strong>`;

  accuracyDiv.style.textAlign = "left";
  accuracyDiv.style.marginLeft = "12%";
  accuracyDiv.style.marginTop = "1%";

  // Render the 11 columns in your table.
  matchData.forEach((match) => {
    const row = document.createElement("tr");

    const values = [
      match.matchName,
      match.redTeams[0] ?? "",
      match.redTeams[1] ?? "",
      match.blueTeams[0] ?? "",
      match.blueTeams[1] ?? "",
      match.redScore,
      match.blueScore,
      match.redPredScore,
      match.bluePredScore,
      match.predictedWinner,
      match.winProbability,
    ];

    values.forEach((value, index) => {
      const cell = document.createElement("td");

      switch (index) {
        case 1:
        case 2:
          cell.style.backgroundColor = "rgb(255, 238, 238)";
          cell.style.color = "rgb(29 78 216)";

          if (match.actualWinner === "Red") {
            cell.style.fontWeight = "bold";
          }
          break;

        case 3:
        case 4:
          cell.style.backgroundColor = "rgb(238, 238, 255)";
          cell.style.color = "rgb(29 78 216)";

          if (match.actualWinner === "Blue") {
            cell.style.fontWeight = "bold";
          }
          break;

        case 5:
          cell.style.backgroundColor = "rgb(255, 238, 238)";
          cell.style.width = "9%";

          if (match.actualWinner === "Red") {
            cell.style.fontWeight = "bold";
          }
          break;

        case 6:
          cell.style.backgroundColor = "rgb(238, 238, 255)";
          cell.style.width = "9%";

          if (match.actualWinner === "Blue") {
            cell.style.fontWeight = "bold";
          }
          break;

        case 7:
          cell.style.backgroundColor = "rgb(255, 238, 238)";
          cell.style.width = "9%";
          break;

        case 8:
          cell.style.backgroundColor = "rgb(238, 238, 255)";
          cell.style.width = "9%";
          break;

        case 10:
          if (match.isCompleted) {
            cell.style.backgroundColor = match.guessedRight
              ? "rgb(134, 207, 163)"
              : "rgb(247, 127, 132)";
          }
          break;
      }

      cell.textContent = value;
      row.appendChild(cell);
    });

    tableBody.appendChild(row);
  });
}

let eventRefreshTimeout = null;
let eventRefreshRunning = false;

function startEventRefresh(year, eventCode) {
  if (eventRefreshTimeout) {
    clearTimeout(eventRefreshTimeout);
  }

  refreshEventPage(year, eventCode);
}

async function refreshEventPage(year, eventCode) {
  if (eventRefreshRunning) return;

  eventRefreshRunning = true;

  try {
    await populateQualMatches(year, eventCode);
    console.log("Event page refreshed.");
  } catch (error) {
    console.error("Unable to refresh event page:", error);
  } finally {
    eventRefreshRunning = false;

    eventRefreshTimeout = setTimeout(
      () => {
        refreshEventPage(year, eventCode);
      },
      5 * 60 * 1000,
    );
  }
}

async function getSOS() {
  const data = await generateRankings();
  const matchData = await populateTable(data);
  const sortedTeams = Object.entries(data)
    .filter(([key, value]) => !isNaN(value)) // Remove NaN values
    .sort((a, b) => b[1] - a[1]);
  var teamAverageResults = {};
  var leagueTeams = [
    "7360",
    "8492",
    "11617",
    "11618",
    "11679",
    "11729",
    "26293",
    "27155",
    "14015",
    "9895",
    "8511",
    "10644",
    "10645",
    "15555",
    "26266",
    "19925",
    "26538",
    "26606",
    "10735",
    "11193",
    "13748",
    "19770",
    "8142",
    "8656",
    "8734",
    "9458",
    "14018",
    "27277",
    "6811",
    "10552",
  ];

  leagueTeams.forEach((team) => {
    teamAverageResults[team] = { "average wins": 0, SOS: 0, rank: 0 };
  });
  console.log(teamAverageResults);
  for (let _ = 0; _ < 10000; _++) {
    for (let i = 0; i < matchData.length; i++) {
      if (i < 20) {
        if (matchData[i]["actual score diff"] < 0) {
          teamAverageResults[matchData[i]["Blue1"]]["average wins"]++;
          teamAverageResults[matchData[i]["Blue2"]]["average wins"]++;
        } else {
          teamAverageResults[matchData[i]["Red1"]]["average wins"]++;
          teamAverageResults[matchData[i]["Red2"]]["average wins"]++;
        }
        continue;
      }
      var win = Math.random();
      if (win < parseInt(matchData[i]["win percentage"]) / 100) {
        if (matchData[i]["score diff"] < 0) {
          // console.log(matchData[i]["Blue1"])
          // console.log(teamAverageResults[matchData[i]["Blue1"]]["average wins"]);
          teamAverageResults[matchData[i]["Blue1"]]["average wins"]++;
          teamAverageResults[matchData[i]["Blue2"]]["average wins"]++;
        } else {
          teamAverageResults[matchData[i]["Red1"]]["average wins"]++;
          teamAverageResults[matchData[i]["Red2"]]["average wins"]++;
        }
      } else {
        console.log("UPset");
        if (matchData[i]["score diff"] > 0) {
          teamAverageResults[matchData[i]["Blue1"]]["average wins"]++;
          teamAverageResults[matchData[i]["Blue2"]]["average wins"]++;
        } else {
          teamAverageResults[matchData[i]["Red1"]]["average wins"]++;
          teamAverageResults[matchData[i]["Red2"]]["average wins"]++;
        }
      }
    }
    // console.log(_);
  }
  console.log(teamAverageResults);
  for (let team of leagueTeams) {
    teamAverageResults[team]["average wins"] /= 10000;
  }
  console.log(teamAverageResults);
  const sortedLeagueRank = Object.entries(teamAverageResults).sort(
    ([, a], [, b]) => b["average wins"] - a["average wins"],
  );
  for (let i = 0; i < sortedLeagueRank.length; i++) {
    teamAverageResults[sortedLeagueRank[i][0]]["rank"] = i;
  }
  for (let i = 0; i < sortedTeams.length; i++) {
    teamAverageResults[sortedTeams[i][0]]["SOS"] =
      i - teamAverageResults[sortedTeams[i][0]]["rank"];
  }
  const sortedSOS = Object.entries(teamAverageResults).sort(
    ([, a], [, b]) => b["SOS"] - a["SOS"],
  );
  console.log(sortedLeagueRank);
  console.log(sortedSOS);
  console.log(sortedTeams);
  const csvContent = convertToCSV(sortedLeagueRank);
  downloadCSV("teams_data.csv", csvContent);
}

function convertToCSV(data) {
  // CSV header
  let csvContent = "Team,Average Wins,SOS,Rank\n";

  // Add each row of data
  data.forEach((row) => {
    const team = row[0];
    const stats = row[1];
    csvContent += `${team},${stats["average wins"]},${stats.SOS},${stats.rank}\n`;
  });

  return csvContent;
}

function downloadCSV(filename, content) {
  const blob = new Blob([content], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  // document.body.removeChild(a);
}
