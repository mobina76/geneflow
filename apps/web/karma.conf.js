module.exports = function (config) {
  config.set({
    frameworks: ['jasmine'],
    customLaunchers: {
      ChromeHeadlessCI: {
        base: 'ChromeHeadless',
        flags: [
          '--disable-gpu',
          '--disable-dev-shm-usage',
          '--disable-breakpad',
          '--disable-crash-reporter',
          '--disable-features=UseChromeOSDirectVideoDecoder',
          '--no-sandbox',
          '--password-store=basic',
          '--user-data-dir=G:\\.angular\\chrome-test-profile'
        ]
      }
    }
  });
};
