#!/bin/bash
dir=$(pwd)
SCRIPTPATH="$( cd "$(dirname "$0")" ; pwd -P )"

if [[ $SCRIPTPATH == $dir ]]; then 
	echo ""
else 
	cd $SCRIPTPATH
fi
\cp -rfv ${SCRIPTPATH}/init/package.json.bak ${SCRIPTPATH}/../package.json
cd ..
npm install 
cd android