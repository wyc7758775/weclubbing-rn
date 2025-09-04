import NavView from "../../../core/NavView";
import {
    DeviceEventEmitter,
    FlatList,
    RefreshControl,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";
import signApi from "../../../pages/mainClerk/api/signApi";
import {
    addSignContext,
    getTemplateSignContextList
} from "../../../card/detail/apis";
import {getTitleOfShare} from "../../../pages/mainClerk/pages/detail/assets/utils";
import Toast from "react-native-root-toast";
import util from "../../../core/util";
import api from "../../../core/api";
import React from "react";
import MerchantClertNoteItem from "../../../card/MerchantClertNoteItem";
import Display from "../../../core/Display";
import Divider from "../../../component/Divider";
import TitleBar from "../../../component/TitleBar";
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import press from "../../../core/press";
import WordLimitTextArea from "../../../component/WordLimitTextArea";
import MultiView from "../../../component/multiview";
import { postQuickMsgInsert } from '../../service'
import QuickReplyItem from "./QuickReplyItem";

export default class AddQuickReplyPage extends NavView {

    constructor(props) {
        super(props)
        const navRouter = this.props.navigation.state.params
        this.successfulCallback = navRouter && navRouter.successfulCallback;

        this.newContent = ''

        this.state = {
            status: "content",
            list: [],
            newContent: '',
            isRefreshing: false,
            isChangeSign: false,
            currentTabIndex: 0, // 当前tab的所引致
            ingTempId: ''
        }
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    saveSign = async () => {
        this.setState({
            status: 'loading'
        })
        try {
            if (this.newContent.trim() === '') {
                throw '快捷语不能为空'
            }
            const params = {
                content: this.newContent,
            }
            const data = await postQuickMsgInsert(params)
            this.setState({
                newContent: ''
            })
            Toast.show("设置成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            if(this.successfulCallback) {
                this.successfulCallback();
            }
            // this.load()
        } catch (e) {
            Toast.show(e, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        } finally {
            this.setState({
                status: 'content'
            })
        }
    }

    titleView = () => {
        const title = "快捷短语"
        return (
            <TitleBar leftView={this.getBackView()} titleView={title} />
        )
    }

    contentTitleView = () => {
        return (
            <React.Fragment>
                <View style={[styles.line, styles.between, styles.middle, { marginBottom: Display.w1(12) }]}>
                    <TextView style={[curStyles.titleFont]}>快捷短语</TextView>
                    <TouchableOpacity style={[styles.centerView,{ width: Display.w1(60) , height: Display.w1(30), backgroundColor: this.state.newContent == '' ? '#DADEE2' : '#2E6DFF', borderRadius: Display.w1(15)}]}
                        onPress={press.onPress(this.saveSign)}
                    >
                        <TextView style={curStyles.subNameFont}>设置</TextView>
                    </TouchableOpacity>
                </View>
                <View style={{ height: Display.w1(210) }}>
                    <WordLimitTextArea
                        value={this.state.newContent || ''}
                        isFocused={this.state.isFocused}
                        backgroundColor={'#fff'}
                        maxLength={30}
                        style={{color: "#27292B", fontSize: 14, lineHeight: 24}}
                        borderWidth={0}
                        placeholderString={"请输入你的快速回复~"}
                        onPressChangeText={(text) => {
                            this.newContent = text
                            this.setState({
                                newContent: text
                            })
                        }}
                    />
                </View>
                <Divider margin={Display.w1(11)} backgroundColor={"#F1F2F5"} height={1} />
            </React.Fragment >
        )
    }

    contentView = () => {
        return (
            <View style={[curStyles.contentBox, styles.container]}>
                {this.contentTitleView()}
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        )
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
            </View>
        );
    }

    render = () => {
        return (
            <View style={[styles.container, { backgroundColor: global_mainColor.backgroundColor }]}>
                {this.titleView()}
                {this.contentView()}
            </View>
        );
    }
}

const curStyles = StyleSheet.create({
    contentBox: {
        marginTop: Display.w1(12),
        marginBottom: Display.w1(25),
        marginLeft: Display.w1(9),
        marginRight: Display.w1(9),
        borderRadius: Display.w1(12),
        backgroundColor: '#fff',
        paddingHorizontal: Display.w1(12),
        paddingVertical: Display.w1(12)
    },
    titleFont: {
        fontSize: util.displayFontSize(14),
        color: '#27292B',
        fontWeight: '700'
    },
    subNameFont: {
        fontSize: 15, color: '#fff'
    },
    touchWrap: {
        marginBottom: Display.w1(48)
    },
    touchBtn: {
        width: Display.w1(351),
        height: Display.w1(44),
        borderRadius: Display.w1(22),
        backgroundColor: global_mainColor.mainColor
    },
    btnFont: {
        fontSize: util.displayFontSize(15),
        color: '#fff'
    },
    tabBox: {
        flex: 1
    }
})
