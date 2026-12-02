# HydroSleep – Water Intake & Sleep Quality Logger

A simple OOPS mini-project built with HTML, CSS and JavaScript. Daily records and goals are stored in the browser using LocalStorage.

## Run
1. Extract `HydroSleep.zip`.
2. Open the `HydroSleep` folder.
3. Double-click `index.html` (or open it with Chrome/Edge).

No server, database, or package installation is required.

## Features
- Add daily water intake in millilitres.
- Record sleep duration in hours.
- Set editable daily goals.
- View progress bars and a last-seven-days summary.
- View and delete daily history.
- Save data automatically in browser LocalStorage.

## OOPS concepts
- Classes and objects: `DailyTracker`, `WaterTracker`, `SleepTracker`.
- Constructor: initializes date and goal values.
- Inheritance: `WaterTracker` and `SleepTracker` extend `DailyTracker`.
- Encapsulation: private fields `#amount` and `#hours`.
- Polymorphism: both child classes override `getProgress()`.

## Important
Data is stored only in the browser profile used to run the app. Clearing browser site data or using a different browser/device can make the records unavailable. The default goals are editable sample values, not medical advice.
