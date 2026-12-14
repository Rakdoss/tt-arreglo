import { string } from 'rollup-plugin-string';
import terser from '@rollup/plugin-terser';
import getBabelOutputPlugin from '@rollup/plugin-babel';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import replace from '@rollup/plugin-replace';
import json from '@rollup/plugin-json';

export default {
    input: "userScript.js",
    output: {
        file: "../dist/userScript.js", format: "iife",
        // Se carga antes que la página: espera solo a que exista <body> (antes de sus scripts)
        // y actúa una vez aunque TizenBrew lo registre varias.
        banner: "(function(){if(window.__ttArreglo)return;window.__ttArreglo=1;function run(){",
        footer: "}if(document.body)run();else new MutationObserver(function(_,o){if(document.body){o.disconnect();run();}}).observe(document,{childList:true,subtree:true});})();"
    },
    plugins: [
        json(),
        string({
            include: "**/*.css",
        }),
        nodeResolve({
            browser: true,
            preferBuiltins: false,
        }),
        commonjs({
            include: [/node_modules/, /mods/],
            transformMixedEsModules: true,
        }),
        getBabelOutputPlugin({
            babelHelpers: 'bundled',
            presets: [
                ['@babel/preset-env', {
                    targets: 'Chrome 47',
                }],
            ],
        }),
        terser({
            ecma: '5',
            mangle: true,
        }),
        replace({
            '\uFFFF': '\u0000',
        })
    ]
};