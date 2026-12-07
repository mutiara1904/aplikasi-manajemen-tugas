from typing import Dict, List


class Store:
    def __init__(self):
        self.mahasiswa: Dict[int, dict] = {}
        self.mata_kuliah: Dict[int, dict] = {}
        self.tugas: Dict[int, dict] = {}
        self._counters = {"mahasiswa": 0, "mata_kuliah": 0, "tugas": 0}

    def next_id(self, entity: str) -> int:
        self._counters[entity] += 1
        return self._counters[entity]

    def reset(self):
        self.__init__()


store = Store()
