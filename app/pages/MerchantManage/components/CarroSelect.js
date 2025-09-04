import React, {Component} from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image
} from 'react-native'
import PropTypes from 'prop-types'
import Display from "../../../core/Display"
import press from "../../../core/press";
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import ArrowRight from "../../../component/ArrowRight";
import DatePicker from "../../../component/DatePicker";
import constant from "../../../core/constant";
import DropDownMenu from "../../../component/DropDownMenu";
import PopupWindow from "../../../component/PopupWindow";


export default class CarroSelect extends Component {
    constructor(props) {
        super(props)
    }

    static defaultProps = {
        name: '名称',
        value: '属性',
        inputType: 'line', // line - category
        children: null,
        isWarn: false,
        showLine: false,
        valueStyles: {},
        nameStyle: {}
    }

    props: {
        name: PropTypes.string,
        value: PropTypes.any,
        onPress: () => void,
        inputType: PropTypes.string,
        children: PropTypes.any,
        isWarn: PropTypes.bool,
        showLine: PropTypes.bool,
        valueStyles: PropTypes.any,
        nameStyle: PropTypes.any
    }

    categoryListView = () => {
        const { value } = this.props
        let arr = []
        for (let i = 0; i < value.length; i++) {
            if (i >= 2) {
                arr.push(
                    <TextView key={'index' + i} style={{fontSize: 12, color: "#202020"}}>…</TextView>
                )
                break;
            }
            arr.push(
                <View key={'index' + i} style={[styles.centerView, curStyles.arrBox]}>
                    <TextView style={{fontSize: 12, color: "#202020"}}>{value[i].name || value[i]}</TextView>
                </View>
            )
        }
        return (
            <View style={[styles.editLine]}>
                {arr}
            </View>
        )
    }

    inputView = () => {
        const { value, valueStyles } = this.props
        return (
            <TextView style={[curStyles.tagFont, valueStyles]}>{value}</TextView>
        )
    }

    timeView = () => {
        const { value, onSelectDate } = this.props
        return (
            <View style={{marginRight: Display.w1(12)}}>
                <DatePicker ref={(picker) => {
                    this.picker = picker
                }} format={"YYYY-MM-DD HH:mm"} color={'#323232'} fontSize={14} simple={false}
                            onSelect={onSelectDate} time={value}/>
            </View>

        )
    }
    warnView = () => {
        return (
            <Image style={{height: Display.w1(15), width: Display.w1(15), tintColor: '#f60b15'}}
                   source={require("../../../img/task/Personaldetails_normal_report.png")}/>
        )
    }
    showPathwayLineView = () => {
        const { showLine, switchLine } = this.props
        return (
            <PopupWindow visible={showLine} mOpacity={1}
                         backgroundColor="#40404030">
                <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                    <DropDownMenu callback={switchLine} mText={['到店商品', '物流商品']} timeOut={300}>
                    </DropDownMenu>
                </View>
            </PopupWindow>
        )
    }
    render() {
        const { name, onPress, inputType, isWarn, showLine, nameStyle, leftView }  = this.props
        return (
            <TouchableOpacity
                onPress={press.onPress(onPress)}
                style={[styles.middle, styles.line, curStyles.tagBox]}>
                    <View  style={[styles.middle, styles.line]}>
                        <TextView style={[curStyles.nameFont, nameStyle]}>{ name }</TextView>
                        { leftView }
                    </View>
                    <View style={[styles.middle, styles.line]}>
                        { isWarn && this.warnView() }
                        { (inputType === 'line' || inputType === 'switchLine') && this.inputView() }
                        { inputType === 'category' && this.categoryListView() }
                        { inputType === 'time' && this.timeView() }
                        <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)}/>
                    </View>
                    { showLine && this.showPathwayLineView() }
            </TouchableOpacity>
        )
    }
}

const curStyles = StyleSheet.create({
    tagBox: {
        height: Display.w1(45),
        paddingHorizontal: Display.w1(15),
        justifyContent: 'space-between'
    },
    nameFont: {fontSize: 16, color: '#323232'},
    tagFont: {
        fontSize: 14, color: '#323232',
        marginRight: Display.w1(6)
    },
    arrBox: {
        height: Display.w1(28),
        maxWidth: Display.w1(150),
        minWidth: Display.w1(72),
        marginRight: Display.w1(12),
        paddingHorizontal: Display.w1(10),
        borderRadius: 14,
        backgroundColor: '#f6f7f8'
    }
})
