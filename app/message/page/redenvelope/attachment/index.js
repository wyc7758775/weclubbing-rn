import NavView from "../../../../core/NavView";
//import AnalyticsUtil from "../../../../AnalyticsUtil";
import ScrollableTabView from "react-native-scrollable-tab-view";
import {View} from "react-native";
import styles from "../../../../core/styles";
import React from "react";
import TitleBar from "../../../../component/TitleBar";
import AttachmentBarComponent from "./component/AttachmentBarComponent";
import AttachmentNewsManager from "./page/dynamic";
import AttachmentProductManager from "./page/product";


export default class RedEnvelopeAddAttachment extends NavView {

    constructor(props) {
        super(props)

        const { attachmentCallbackData, selectedIndex, attachedType, merchantCode, showAttachment } = this.props.navigation.state.params;

        this.attachmentCallbackData = null;
        if (attachmentCallbackData) {
            this.attachmentCallbackData = attachmentCallbackData;
        }

        this.selectedIndex = -1;
        this.selectedIndex = selectedIndex;

        this.attachedType = '';
        this.attachedType = attachedType;

        this.merchantCode = '';
        if (merchantCode) {
            this.merchantCode = merchantCode;
        }

        this.showAttachment = false;
        if (showAttachment) {
            this.showAttachment = showAttachment;
        }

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
        if (this.attachedType != 0) {
            if (this.attachedType == 'dynamic') {
                dynamicIndex = this.selectedIndex;
            } else {
                goodsIndex = this.selectedIndex;
            }
        }
        return (
            <ScrollableTabView
                renderTabBar={() => <AttachmentBarComponent showAttachment={this.showAttachment}/>}
                locked={false}
                initialPage={0}
                tabBarPosition={'top'}
            >
                {
                    !this.showAttachment ?
                        <View tabLabel={'商品'} style={[styles.container]} >
                            <AttachmentProductManager merchantsCode={this.merchantCode} callbackData={this.callbackProductData} goodsIndex={goodsIndex}/>
                        </View> : null
                }
                <View tabLabel={'动态'} style={[styles.container]}>
                    <AttachmentNewsManager code={this.merchantCode} callbackData={this.callbackNewsData}  dynamicIndex={dynamicIndex}/>
                </View>
            </ScrollableTabView>
        )
    }


    render() {
        return (
            <React.Fragment>
                <TitleBar leftView={this.getBackView()} titleView={'添加附件'}/>
                {this.ContentView()}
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
