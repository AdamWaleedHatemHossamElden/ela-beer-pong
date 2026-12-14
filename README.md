# Erasmus Life Athens • Tuesday Beer Pong

The GitHub Pages site serves static HTML, CSS and JavaScript from the root of main. The scores, winners, records and graphics all come from results.js.

## Weekly update

1. Check the completed Challonge bracket and append its date, bracket ID and scoring placements to results.js. Use the event date in YYYY-MM-DD format and enter each team once. Include all tied teams, including everyone tied for ninth.
2. Run `node --test tests/season.test.cjs` to validate scoring and rank calculations. Check the latest results and bracket in the browser. Serve the folder over HTTP locally for full image exports.
3. Commit the result, push main and verify the published standings. Use **Share standings** to save the PNG or share the file on a supported device. The selector defaults to the latest tournament. Choose an earlier date to recreate the standings as of that night. The image includes tied teams through rank 10 and the weekly podium. Sharing never posts automatically.

## Rules and privacy

- Each tied team earns full points for its place. Equal season totals share a rank, so two teams in fourth are followed by sixth.
- Identity uses trimmed, case-insensitive team names. The first scoring spelling is displayed. The search tolerates variations such as F&F and FnF without merging names in the results. Only combine aliases in results.js after confirmation.
- Nights counts scoring nights. Movement compares ranks with the prior recorded tournament. NEW marks a first scoring night. The biggest climbs list excludes first appearances and includes ties at the cutoff.
- The favourite is stored in this browser on this device. It never changes rankings or appears on the exported graphic.
