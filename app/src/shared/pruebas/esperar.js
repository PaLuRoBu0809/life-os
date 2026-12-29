const { configure } = require('@testing-library/react-native');

// Cuánto espera `findBy…` y `waitFor`. Con el segundo de fábrica, un equipo ocupado o la CI fallan sin razón.
configure({ asyncUtilTimeout: 10000 });
