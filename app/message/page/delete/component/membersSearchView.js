import React, {PureComponent} from "react";
import {
    Dimensions,
    NativeModules,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import * as Display from "../../../../core/Display";
import ImageCache from "../../../../component/ImageCache";
import api from "../../../../core/api";
import TextView from "../../../../component/TextView";
import styles from "../../../../core/styles";
import PropTypes, {any} from "prop-types";
import NewFlatList from "../../../../component/new-FlatList";
import util from "../../../../core/util";
import ChooseaFriendItem from "../../../../huanxinim/ChooseaFriendItem";

const { StatusBarManager } = NativeModules;
const SECTIONHEIGHT = 50;
const ROWHEIGHT = Display.w1(80);
const WordHeight = 15;
const totalheight = {};//每个字母对应的总高度
const defaultLetter = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"];
const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height
export default class membersSearchView extends PureComponent {
    constructor(props) {
        super(props);

        this.state = {
            contentText:''
        };
    }

    _renderSearchListRow=(data)=> {
        let item = data.item;
        let slected = this.props.selectEditMap[item.id];
        return (<ChooseaFriendItem onPressSelectEdit={ ()=>{ this.props.selectEidtItem(item.id); }} selected={slected} data={item} allSelected={this.props.allSelected} index={data.index} type={this.props.type} showbutton={this.props.showbutton} groupData={this.props.groupData} areArr={this.props.checkArr} imageArr={this.props.imageArr} onPress={() => this.props.selectedItem(dataJson)}/>)
    }


    render() {
        const { sessionList, popupData, cancelShow, clickOnSend, keyBoardHeight } = this.props;
        let topHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() :  0;
        if (Platform.OS === "ios") {
            StatusBarManager.getHeight(height => {
                topHeight = height + Display.w1(6);
            });
        }
        topHeight = topHeight + 44 + Display.w1(50);
        return(
            <View style={[styles.absolute, {width: "100%", height:screenH - topHeight,backgroundColor: '#ffffff', top: topHeight}]}>
                <NewFlatList
                    data={this.props.searchList}
                    removeClippedSubviews={true}
                    renderItem={this._renderSearchListRow}
                    refreshing={false}
                    extraData={this.props.state}
                />
            </View>
        );
    }
}
membersSearchView.propTypes = {
    cancelShow: PropTypes.func,
    selectEidtItem: PropTypes.array,
    selectEditMap: PropTypes.array,
    allSelected: PropTypes.bool,
    type: PropTypes.string,
    checkArr: PropTypes.array,
    imageArr: PropTypes.array,
    selectedItem: PropTypes.func,
    state: any,
    searchList: PropTypes.array,
    groupData: PropTypes.object,
    showbutton: PropTypes.bool,
}
membersSearchView.defaultProps = {
    contentData: null,
    selectEidtItem: [],
    selectEditMap: [],
    allSelected: false,
    type: '',
    checkArr: [],
    imageArr: [],
    selectedItem: null,
    state: null,
    searchList: [],
    groupData: null,
    showbutton: false,
}
