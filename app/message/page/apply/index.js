import NavView from "../../../core/NavView";
import ScrollableTabView from "react-native-scrollable-tab-view";
import AttachmentBarComponent from "../redenvelope/attachment/component/AttachmentBarComponent";
import {View} from "react-native";
import styles from "../../../core/styles";
import AttachmentProductManager from "../redenvelope/attachment/page/product";
import AttachmentNewsManager from "../redenvelope/attachment/page/dynamic";
import React from "react";
import TitleBar from "../../../component/TitleBar";
import GroupOfProcessed from "./page/processed/GroupOfProcessed";
import GroupOfUntreated from "./page/untreated/GroupOfUntreated";
// import GroupPopupWindow from "../invitation/component/GroupPopupWindow";

export default class IMGroupApply extends NavView {

    constructor(props) {
        super(props)

        const { merchantCode } = this.props.navigation.state.params;

        this.merchantCode = '';
        if (merchantCode && merchantCode != undefined) {
            this.merchantCode = merchantCode;
        }
        this.showAttachment = false;

        this.state = {
            isShow: false
        }
    }

    // 动态回调
    callbackNewsData = (data) => {
        if (this.attachmentCallbackData){
            this.attachmentCallbackData({attachedType:'dynamic',item:data.item,selectedIndex:data.selectedIndex});
        }
        this.exitView();
    }

    // 商品回调
    callbackProductData = (data) => {
        if (this.attachmentCallbackData && data){
            this.attachmentCallbackData({attachedType:'goods',item:data.item,selectedIndex:data.selectedIndex});
        }
        this.exitView();
    }

    ContentView = () => {
        let dynamicIndex = -1;
        let goodsIndex = -1;
        return (
            <ScrollableTabView
                renderTabBar={() => <AttachmentBarComponent showAttachment={this.showAttachment}/>}
                locked={false}
                initialPage={0}
                tabBarPosition={'top'}
            >
                <View tabLabel={'未处理'} style={[styles.container]} >
                    <GroupOfUntreated merchantCode={this.merchantCode} callbackData={this.callbackProductData} goodsIndex={goodsIndex}/>
                </View>
                <View tabLabel={'已处理'} style={[styles.container]}>
                    <GroupOfProcessed merchantCode={this.merchantCode} callbackData={this.callbackNewsData}  dynamicIndex={dynamicIndex}/>
                </View>
            </ScrollableTabView>
        )
    }

    render() {
        return (
            <React.Fragment>
                <TitleBar leftView={this.getBackView()} titleView={'加群申请'}/>
                {this.ContentView()}
                {/*<GroupPopupWindow showAlert={true}/>*/}
                {/*<SwitchNavigate navigation={this.props.navigation}/>*/}

                {/*<AddMenus handleClose={() => {*/}
                {/*    this.setState({*/}
                {/*        isShow: !this.state.isShow*/}
                {/*    })*/}
                {/*}} navRouter={this.navRouter} isShow={this.state.isShow}/>*/}
            </React.Fragment>
        )
    }
}
