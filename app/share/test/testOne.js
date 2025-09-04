import React from "react";
import {View, Text} from "react-native";
import TabTemplate from "./TabTemplate";

class TestOne extends React.PureComponent {
    constructor(props) {
        super(props);
        this.state = {
            dataList:
                [
                    {
                        id: 'one',
                        name: '第一',
                        view: this.oneView()
                    },
                    {
                        id: 'two',
                        name: '第二',
                        view: this.twoView()
                    },
                    {
                        id: 'three',
                        name: '第三',
                        view: this.threeView()
                    },
                    {
                        id: 'four',
                        name: '第四',
                        view: this.fourView()
                    },
                ],
        }
    }

    oneView = () => {
        return (
            <View>
                <Text>这是第一三个界面</Text>
            </View>
        );
    }

    twoView = () => {
        return (
            <View>
                <Text>这是第二个界面</Text>
            </View>
        );
    };

    threeView = () => {
        return (
            <View>
                <Text>这是第三个界面</Text>
            </View>
        );
    };

    fourView = () => {
        return (
            <View>
                <Text>这是第四个界面</Text>
            </View>
        );
    };

    render() {
        let {dataList} = this.state;
        return (
            <View style={{flex: 1}}>
                <Text>11111</Text>
                <TabTemplate
                    dataList={dataList}
                    tabIndex={5}
                    position={'top'}
                />
            </View>
        );
    }
}

export default TestOne;
