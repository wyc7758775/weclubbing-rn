import React, { Component } from 'react'
import {
    View, Text, TouchableOpacity, Image, StyleSheet, Linking
} from 'react-native'
import TextView from "../../../../component/TextView"
import api from "../../../../core/api"
import Display from "../../../../core/Display"
import {comStyle, defaultFontColor, mainColor} from "../../../styles/comStyle";
import goldStyles from "../../../../core/styles"
import constant from "../../../../core/constant"


export default class LinkMan extends Component {
    constructor(props) {
        super(props)
        let { phone } = props.data
        let tempPhoneList = phone.split(',')
        let phoneList = []
        tempPhoneList.map(item => {
            if (item) {
                phoneList.push(item)
            }
        })
        this.state = {
            showLine: false,
            phoneList: phoneList
        }
    }
    render() {
        
        return (
            <View>
                { this.renderContentView() }
                {
                    this.state.showLine ?
                        <PopupWindow visible={this.state.showLine} mOpacity={1}
                                    backgroundColor="#40404030">
                            <View style={[goldStyles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={this.showLineOff} mText = {this.state.phoneList} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        )
    }
    renderContentView = () => {
        const { userHeadimg, userName  } = this.props.data
        return (
            <View style={[comStyle.flexRow, styles.card, comStyle.spaceBetween]}>
                <View style={[comStyle.flexRow]}>
                    {
                        userHeadimg?<Image style={styles.headImgBox} source={api.toSource(userHeadimg)}/>: 
                        <View style={[styles.headImgBox, {backgroundColor: '#fefefe'}]}></View>
                    }
                    <View>
                        <TextView style={styles.nameFont}>{userName}</TextView>
                        <TextView style={styles.subFont}>项目联系人</TextView>
                    </View>
                </View>
                <TouchableOpacity style={[styles.linkManBox, comStyle.flexColumnCenter]} onPress={() => this.btnCallPhone()}>
                    <Image style={styles.linkManImgBox} source={require('../../../../img/aftersale/telservice.png')}/>
                </TouchableOpacity>
            </View>
        )
    }
    // data active
    // 1, 拨打电话
    btnCallPhone = () => {
        if (this.state.phoneList.length == 1) {
            this.callPhone(this.state.phoneList[0]);
        } else if (this.state.phoneList.length > 0) {
            this.showLine();
        }
    }
    callPhone = (phone) => {
        Linking.canOpenURL("tel:"+phone).then(supported => {
            if (supported) {
                return Linking.openURL("tel:"+phone);
            }
        }).catch((err) => {
        });
    }
    showLine = () =>{
        this.setState({showLine:true});
    }
    showLineOff = (line) =>{
        this.setState({showLine: false})
        if (this.state.phoneList.length > 0 && this.state.phoneList[line]) {
            this.callPhone(this.state.phoneList[line])
        }
    }
}
const styles = StyleSheet.create({
    card: {
        paddingHorizontal: Display.w1(16),
        paddingVertical: Display.w1(6),
        backgroundColor: 'white',
        borderRadius: Display.w1(8),
        marginTop: Display.w1(12),
        marginBottom: Display.w1(12),
        width: '100%'
    },
    linkManBox: {
        width: Display.w1(30),
        height: Display.w1(30),
        borderWidth: Display.w1(1),
        borderColor: global_mainColor.mainColor,
        borderStyle: 'solid',
        borderRadius: Display.w1(30)
    },
    linkManImgBox: {
        width: Display.w1(19),
        height: Display.w1(19)
    },
    nameFont: {
        fontSize: 14,
        color: mainColor,
        marginBottom: Display.w1(2)
    },
    subFont: {
        fontSize: 12,
        color: defaultFontColor
    },
    headImgBox: {
        width: Display.w1(48),
        height: Display.w1(48),
        borderRadius: Display.w1(5),
        overflow: 'hidden',
        marginRight: Display.w1(8)
    }
})
