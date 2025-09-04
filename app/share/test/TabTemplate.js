import React from "react";
import {Text, View, TouchableOpacity, Dimensions} from "react-native";
import PropTypes from 'prop-types';


class TabTemplate extends React.PureComponent {

    constructor(props) {
        super(props);

        this.state = {
            /**
             * 默认下标
             * @modifyTime 2020/8/17 16:13
             */
            defaultIndex: 0,

            /**
             * 切换按钮位置
             * @modifyTime 2020/8/17 16:13
             */
            position: 'top' | 'bottom'
        };


    }

    static defaultProps = {

        /**
         * 数据源
         * @modifyTime 2020/8/13 20:24
         */
        dataList: [],

        /**
         * 默认tab卡的下标
         * @modifyTime 2020/8/13 20:14
         */
        defaultIndex: 0,

        /**
         * 默认tab卡的切换按钮位置
         * @modifyTime 2020/8/13 20:15
         */
        position: 'top',


    }

    props: {

        /**
         * 数据源
         * @modifyTime 2020/8/17 17:55
         */
        dataList: PropTypes.array;

        /**
         * 指定选项卡下标
         * @modifyTime 2020/8/17 16:10
         */
        tabIndex: PropTypes.number;

        /**
         * 默认tab卡的切换按钮位置
         * @modifyTime 2020/8/17 16:11
         */
        position: PropTypes.string;

        /**
         * 默认tab卡的切换按钮样式
         * @modifyTime 2020/8/17 16:12
         */
        tabBarStyle: PropTypes.any;

        /**
         * 默认界面的样式
         * @modifyTime 2020/8/17 17:39
         */
        tabViewStyle: PropTypes.any;

        /**
         * 回调函数
         * @modifyTime 2020/8/17 16:12
         */
        callBack: () => void;
    }

    /**
     * 遍历选项卡视图
     * @modifyTime 2020/8/17 16:14
     */
    traverseTabView = (result) => {
        let { defaultIndex } = this.state;
        if (result) {
            return (
                result.map((item, index) => {
                    if (index === defaultIndex) {
                        return (
                            <View key={'view_' + index}
                                  style={{
                                      width: Dimensions.get('window').width,
                                      // height: 100,
                                      // backgroundColor: '#ffffff',
                                      // justifyContent: 'center',
                                      // alignItems: 'center'
                                  }}>
                                <View>{item.view}</View>
                            </View>
                        );
                    }
                })
            );

        }
    }

    /**
     * 遍历选项卡名称
     * @modifyTime 2020/8/17 16:14
     */
    traverseTabBar = (result) => {
        let { defaultIndex } = this.state;
        if (result) {
            return (
                result.map((item, index) => {
                    return (
                        <View key={'name_' + index}>
                            <TouchableOpacity onPress={() => this.setState({defaultIndex: index})}
                                              style={{width: 70, height: 60, padding: 10}}>
                                <View style={{
                                    backgroundColor: index === defaultIndex ? global_mainColor.mainColor : null,
                                    padding: 10,
                                    borderRadius: 5
                                }}>
                                    <Text
                                        style={{color: index === defaultIndex ? '#fff' : null}}>{item.name}</Text>
                                </View>
                            </TouchableOpacity>
                        </View>

                    );
                })
            );

        }
    }

    renderView = () => {
        let viewResult = [];

        const { position, tabBarStyle, tabViewStyle, dataList, tabIndex } = this.props;

        console.log('打印17:12:', dataList);

        /**
         * 获取数组的长度
         * @modifyTime 2020/8/17 19:58
         */
        let dataListLength = Object.keys(dataList).length;

        if (!dataList || !position || dataListLength === 0) {
            return;
        }

        if (tabIndex && tabIndex <= (dataListLength - 1)) {
            this.setState({defaultIndex: tabIndex});
        }

        /**
         * 默认的标签栏样式
         * @modifyTime 2020/8/13 21:56
         */
        let defaultTabBarStyle = {
            flexDirection: 'row',
            justifyContent: 'flex-start'
        };

        /**
         * 默认界面样式
         * @modifyTime 2020/8/17 17:38
         */
        let defaultTabViewStyle = {
            flexDirection: 'row',
            justifyContent: 'flex-start'
        };

        switch (position) {
            case 'bottom':
                viewResult.push(
                    <View style={{flex: 1}} key={'bottom'}>
                        <View style={[defaultTabViewStyle, tabViewStyle]}>
                            {this.traverseTabView(dataList)}
                        </View>
                        <View style={[defaultTabBarStyle, tabBarStyle]}>
                            {this.traverseTabBar(dataList)}
                        </View>
                    </View>
                );
                break;
            default:
                viewResult.push(
                    <View style={{flex: 1}} key={'other'}>
                        <View style={[defaultTabBarStyle, tabBarStyle]}>
                            {this.traverseTabBar(dataList)}
                        </View>
                        <View style={[defaultTabViewStyle, tabViewStyle]}>
                            {this.traverseTabView(dataList)}
                        </View>
                    </View>
                );
                break;
        }

        return viewResult;

    }

    render() {
        return (
            <View style={{flex: 1}}>
                {this.renderView()}
            </View>

        );

    }
}

export default TabTemplate;
