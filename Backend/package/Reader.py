
from multiprocessing import cpu_count

from package.Parallel import Parallel

class Reader:
    def __init__(self, sequences, motifs, num_processes=None):
        """
        Initializes the Reader class.
        :param sequences: List of DNA sequences.
        :param motifs: List of motifs to search (minimum 1).
        :param num_processes: Number of processes to use.
        """
        if isinstance(motifs, str):
            self.motifs = [motifs]
        else:
            self.motifs = motifs
        self.sequences = sequences
        self.num_processes = num_processes or cpu_count()
        self.parallel = Parallel(self.num_processes)

    def transform_results(self, results):
        data = {}
        names = []
        name_count = 1
        name_to_number = {}

        for result in results:
            sequence_number = result["sequence_number"]
            sproblem = result["sproblem"]

            if sequence_number not in name_to_number:
                name_to_number[sequence_number] = name_count
                names.append({"name": sequence_number, "number": name_count})
                name_count += 1
            if sproblem not in data:
                data[sproblem] = []

            data[sproblem].append(
                {
                    "sequence_number": name_to_number[sequence_number],
                    "hits": result["hits"],
                    "positions": result["positions"],
                    "largest_position": result["largest_position"],
                }
            )

        return {"data": data, "names": names}

    def result(self):
        """
        Searches for motifs in sequences and calculates a summary.
        :return: JSON with details and summary of found motifs.
        """
        tasks = self.parallel.generate_tasks(self.motifs, self.sequences)

        results = self.parallel.execute(tasks)

        transformed_results = self.transform_results(results)
        return transformed_results