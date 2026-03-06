import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type LoadState = 'idle' | 'loading' | 'success' | 'error';
type TodoItem = {
  id: number;
  title: string;
  completed: boolean;
};

export function HomeScreen() {
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);

  const fetchData = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      setLoadState('loading');
      setErrorMsg('');

      const res = await fetch(
        'https://jsonplaceholder.typicode.com/todos?_limit=5',
        { signal: controller.signal },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data: TodoItem[] = await res.json();
      setTodos(data);
      setLoadState('success');
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setLoadState('error');
      setErrorMsg(error instanceof Error ? error.message : '未知错误');
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  const handleRefresh = async () => {
    if (loadState === 'loading' || refreshing) return;
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchData();
    return () => {
      controllerRef.current?.abort();
    };
  }, [fetchData]);

  if (loadState === 'loading' || loadState === 'idle') {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
        <Text style={styles.tip}>加载中...</Text>
      </View>
    );
  }

  if (loadState === 'error') {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>加载失败：{errorMsg}</Text>
        <Button title="重试" onPress={fetchData} />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <Text style={styles.title}>Todo 列表</Text>

      <FlatList
        refreshing={refreshing}
        style={styles.list}
        data={todos}
        keyExtractor={item => String(item.id)}
        onRefresh={handleRefresh}
        ListEmptyComponent={<Text style={styles.tip}>暂无数据</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDesc}>
              状态：{item.completed ? '已完成' : '未完成'}
            </Text>
          </View>
        )}
      />

      <Button title="手动刷新" onPress={fetchData} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  tip: {
    marginTop: 8,
    color: '#666',
  },
  error: {
    marginBottom: 12,
    color: '#d33',
  },
  page: { flex: 1, paddingHorizontal: 16, paddingVertical: 36 },
  list: { marginTop: 12, marginBottom: 12 },
  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  cardTitle: { fontSize: 16, fontWeight: '600' },
  cardDesc: { marginTop: 4, color: '#666' },
});
