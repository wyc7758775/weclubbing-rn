#!/bin/bash -e
dir=$(pwd)
SCRIPTPATH="$( cd "$(dirname "$0")" ; pwd -P )"

channel_array=(
vicpalm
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





1.修改AndroidManifest.xml中的“1138190715085099#zstalk”为“1138190715085099#test”
2.修改constant.js中的isDebug为“var isDebug = true;”
3.修改constant.js中的SERVER_NAME_H5为“SERVER_NAME_H5=test”
4.修改weclubbing/android/init/node_modules/react-native-wechat/android/src/main/java/com/theweflex/react/WeChatModule.java 
中的“miniProgramObj.miniprogramType = data.getInt("miniprogramType");” 为“miniProgramObj.miniprogramType = 2;”，建议覆盖文件的方式实现



# assembleDebug
