#!/bin/bash -e
dir=$(pwd)
SCRIPTPATH="$( cd "$(dirname "$0")" ; pwd -P )"

channel_array=(
vicpalm
huawei
xiaomi
oppo
vivo
)

function change_channel() {
	channel_des=$1
	channel_src=(vicpalm channel value)

	src=${SCRIPTPATH}/init/AndroidManifest.xml.channel
	des=${SCRIPTPATH}/app/src/main/AndroidManifest.xml


	\cp -rfv ${src} ${des}
	ss="s,vicpalm channel value,${channel_des},g"

	sed -i '' "`echo $ss`" ${des}
}

for item in ${channel_array[@]} 
do 
	change_channel $item
	./gradlew assembleRelease --console plain

	mkdir -p ./apk_release
	build_date=`date +%Y-%m-%d-%H-%M-%S`
	mv $SCRIPTPATH/app/build/outputs/apk/release/app-release.apk $SCRIPTPATH/apk_release/$item-$build_date.apk
done


# assembleDebug