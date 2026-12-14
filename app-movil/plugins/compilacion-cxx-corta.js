
const { withProjectBuildGradle } = require('expo/config-plugins');

const MARCA = '// [compilacion-cxx-corta]';

const BLOQUE = `
${MARCA} Generado por plugins/compilacion-cxx-corta.js: compila el C++ en una ruta corta.
subprojects { sub ->
  ['com.android.application', 'com.android.library'].each { tipo ->
    sub.plugins.withId(tipo) {
      def abreviatura = Integer.toString(Math.abs(sub.name.hashCode()), 36)
      sub.android.externalNativeBuild.cmake.buildStagingDirectory =
          new File(System.getProperty('user.home'), '.cxx/' + abreviatura)
      sub.android.defaultConfig.externalNativeBuild.cmake.arguments('-DCMAKE_OBJECT_PATH_MAX=240')
    }
  }
}
`;

module.exports = function compilacionCxxCorta(config) {
  return withProjectBuildGradle(config, cfg => {
    const texto = cfg.modResults.contents;
    if (!texto.includes(MARCA)) {
      const ancla = 'apply plugin: "expo-root-project"';
      cfg.modResults.contents = texto.includes(ancla)
        ? texto.replace(ancla, `${BLOQUE}\n${ancla}`)
        : texto + BLOQUE;
    }
    return cfg;
  });
};
