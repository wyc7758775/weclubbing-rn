#!/bin/bash

dir=$(pwd)
SCRIPTPATH="$( cd "$(dirname "$0")" ; pwd -P )"

rm_moules() {
	for file in $1/*
	do 
		echo $file
		tmp_dir=${file#*./init/node_modules/}
		echo ${tmp_dir}
		\rm -rfv ${SCRIPTPATH}/../node_modules${tmp_dir}
	done
}

if [[ $SCRIPTPATH == $dir ]]; then 
	echo ""
else 
	cd $SCRIPTPATH
fi

# rm -rfv ${SCRIPTPATH}/app/build
rm_moules ./init/node_modules/

\cp -rfv ${SCRIPTPATH}/init/node_modules/* ${SCRIPTPATH}/../node_modules
\cp -rfv ${SCRIPTPATH}/init/copy/* ${SCRIPTPATH}/../

channel_des=vicpalm
channel_src=(vicpalm channel value)

src=${SCRIPTPATH}/init/AndroidManifest.xml.channel
des=${SCRIPTPATH}/app/src/main/AndroidManifest.xml


\cp -rfv ${src} ${des}

sed -i 's,vicpalm channel value,vicpalm,g' ${des}
# assembleDebug

<<EOF
brew install node
brew install watchman
npm install -g yarn react-native-cli

docker-machine env default
EOF