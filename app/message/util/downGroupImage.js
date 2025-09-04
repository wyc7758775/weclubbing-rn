// 显示消息类型
import operaFile from "../../huanxinim/operaFile";
import api from "../../core/api";
import {DeviceEventEmitter} from "react-native";

exports.downloadgruopImage = function (groupType, groupId, merchantCode) {
    if (groupType == 1){ // 旗下精英群

        operaFile.isFirstgetHeadImg(merchantCode,function(ret){

            if(!ret){//Had save the head icon at local
                // 获取本地缓存图片
                operaFile.getLocalImgMap(function (localImgMap) {
                    //User localImg to render
                    //获取服务器数据图片
                    operaFile.getServerImgMap(merchantCode,function (serverImgMap,count,cletkdata) {

                        //对比本地图片与服务器获取的图片数量是否一致，不一致就去下载
                        operaFile.compareMap(serverImgMap,localImgMap,function (tempMap,counts) {
                            if(counts > 0){
                                if (cletkdata){
                                    api.save('groupId' + groupId, cletkdata, (error) => {});
                                }
                                operaFile.downloadImgFiles(tempMap,counts,()=>{
                                    DeviceEventEmitter.emit('LocalImageLoadComplete',null);
                                });
                            }
                        });
                    });
                });
            }else{//first get data from server
                operaFile.headDownloadAllFile(merchantCode,()=>{
                    DeviceEventEmitter.emit('LocalImageLoadComplete',null);
                });
            }
        });// end operaFile.isFirstgetHeadImg

    } else if (groupType == 3){  // 事业合伙人群

        operaFile.isFirstgetHeadImg(groupId,function(ret){

            if(!ret){//Had save the head icon at local
                //从本地获取图片
                operaFile.getLocalGroupMembersImgMap(function (localImgMap) {
                    //User localImg to render
                    //从服务器获取图片
                    operaFile.getGroupMembersMap(groupId,function (serverImgMap,count,cletkdata) {
                        //对比本地图片与服务器获取的图片数量是否一致，不一致就去下载
                        operaFile.compareMap(serverImgMap,localImgMap,function (tempMap,counts) {
                            if(counts > 0){
                                if (cletkdata){
                                    api.save('groupId' + groupId, cletkdata, (error) => {});
                                }
                                operaFile.downMembersloadImgFiles(tempMap,counts,()=>{
                                    DeviceEventEmitter.emit('LocalImageLoadComplete',null);
                                });
                            }
                        });
                    });
                });
            }else{//first get data from server
                operaFile.headMembersDownloadAllFile(groupId,()=>{
                    DeviceEventEmitter.emit('LocalImageLoadComplete',null);
                });
            }
        });// end operaFile.isFirstgetHeadImg

    }
}
