import React from "react";
import {Image, Text, TouchableOpacity, View} from "react-native";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import PropTypes from "prop-types";

class IconAndText extends React.PureComponent {
    constructor(props) {
        super(props);
        this.state = {}
    }

    static defaultProps = {
        dataList: [],
        isShowMarginLeft: null,
        style: null,
        itemWidth: 174,
        itemHeight: 48,
        layout: null
    }

    props: {

        /**
         * 数据源
         */
        dataList: PropTypes.any;

        /**
         * item宽度
         */
        itemWidth: PropTypes.number;

        /**
         * item高度
         */
        itemHeight: PropTypes.number;

        /**
         * 项目在主轴上的对齐方式
         *
         * justify可能的值是:
         *
         * - `'start'` 左对齐 - 默认值
         * - `'end'` 右对齐
         * - `'center'` 居中
         * - `'between'` 两端对齐,项目之间的间隔都相等
         * - `'around'` 每个项目两侧的间隔相等
         *
         */
        justify?: 'start' | 'end' | 'center' | 'between' | 'around';
        // style: PropTypes.any;
    }

    traverse = (result) => {
        let {itemHeight} = this.props;
        let viewList = [];

        const defaultStyles = {
            width: Display.w1(18),
            height: Display.w1(18)
        }

        let dataListLength = Object.keys(result).length;

        if (result && dataListLength) {
            result.map((item, index) => {
                if (item.url && item.text) {
                    viewList.push(
                        <TouchableOpacity onPress={item.onPressName} key={'i' + index}>
                            <View style={{alignItems: 'center', justifyContent: 'center', height: itemHeight}}>
                                <View>
                                    <Image style={[defaultStyles]} source={item.url}/>
                                </View>
                                <View style={{marginTop: Display.w1(4)}}>
                                    <TextView style={{fontSize: Display.w1(8)}}>{item.text}</TextView>
                                </View>
                            </View>
                        </TouchableOpacity>
                    );
                } else {
                    return (
                        <View>
                            <Text>
                                数据源有问题
                            </Text>
                        </View>
                    );

                }
            })
        }

        return viewList;

    }

    renderContent = () => {
        let {dataList, itemWidth, itemHeight, justify} = this.props;
        let viewList = []

        let dataListLength = Object.keys(dataList).length;

        let temporaryTxt;
        switch (justify) {
            case 'start':
                temporaryTxt = 'flex-start';
                break;
            case 'end':
                temporaryTxt = 'flex-end';
                break;
            case 'between':
                temporaryTxt = 'space-between';
                break;
            case 'around':
                temporaryTxt = 'space-around';
                break;
            default:
                temporaryTxt = dataListLength === 1 ? 'flex-start' : 'space-between';
                break;
        }

        if (dataList && dataListLength) {
            if (dataListLength === 1) {
                viewList.push(
                    <View
                        key={'one'}
                        style={{
                            flexDirection: 'row',
                            justifyContent: justify ? temporaryTxt : 'flex-start',
                            alignItems: 'center',
                            width: Display.w1(itemWidth),
                            height: Display.w1(itemHeight)
                        }}
                    >
                        {this.traverse(dataList)}
                    </View>
                );
            } else {
                viewList.push(
                    <View
                        key={'two'}
                        style={{
                            flexDirection: 'row',
                            justifyContent: justify ? temporaryTxt : 'space-between',
                            alignItems: 'center',
                            width: Display.w1(itemWidth),
                            height: Display.w1(itemHeight)
                        }}
                    >
                        {this.traverse(dataList)}
                    </View>
                );
            }
        }

        return viewList;

    }


    render() {
        return (
            <View>
                {this.renderContent()}
            </View>
        );
    }
}

export default IconAndText;
