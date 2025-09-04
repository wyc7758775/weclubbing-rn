#!/bin/sh

rm -rf weclubbing/assets

rm -f weclubbing/main.jsbundle
	
cd ..

react-native bundle --entry-file ./index.js --bundle-output ./ios.enterprise/weclubbing/main.jsbundle --platform ios --assets-dest ./ios.enterprise/weclubbing --dev false

cd ios
